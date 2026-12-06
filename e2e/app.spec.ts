import { expect, test, type Locator, type Page } from '@playwright/test'

// Every test starts as someone who has seen the guide before, so it does not cover the page.
// The guide test below starts with nothing saved instead.
test.use({
    storageState: {
        cookies: [],
        origins: [{ origin: 'http://localhost:5173', localStorage: [{ name: 'pathlab-guide-seen', value: 'true' }] }],
    },
})

// The cells are drawn row by row, so the cell at (row, col) is number row * cols + col
function cell(page: Page, row: number, col: number, cols = 20): Locator {
    return page.locator('.grid .cell').nth(row * cols + col)
}

// The value next to a label in the results panel, for example stat(page, 'Status')
function stat(page: Page, label: string): Locator {
    return page.locator('.stat', { hasText: label }).locator('span').last()
}

// Opens the menu with this label and clicks one of its options
async function choose(page: Page, label: string, option: string) {
    await page.getByRole('combobox', { name: label, exact: true }).click()
    await page.getByRole('option', { name: option, exact: true }).click()
}

async function drag(page: Page, from: Locator, to: Locator) {
    const a = await from.boundingBox()
    const b = await to.boundingBox()
    if (a === null || b === null) throw new Error('Cell is not on the screen')
    await page.mouse.move(a.x + a.width / 2, a.y + a.height / 2)
    await page.mouse.down()
    await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2, { steps: 20 })
    await page.mouse.up()
}

// Test 1
test('draw a wall, erase one cell of it, run BFS and see the shortest path', async ({ page }) => {
    await page.goto('/')
    await choose(page, 'Rows', '10')
    await choose(page, 'Columns', '20')
    await page.getByRole('button', { name: 'Clear', exact: true }).click()
    await expect(page.locator('.cell.wall')).toHaveCount(0)

    await drag(page, cell(page, 0, 5), cell(page, 8, 5))
    await expect(page.locator('.cell.wall')).toHaveCount(9)
    await cell(page, 3, 5).click()
    await expect(page.locator('.cell.wall')).toHaveCount(8)

    await page.locator('.slider').fill('10')
    await page.getByRole('button', { name: 'Run', exact: true }).click()

    await expect(stat(page, 'Status')).toHaveText('Path found')
    await expect(stat(page, 'Path length')).toHaveText('28')
    // 29 cells on the path, start and goal keep their own colors
    await expect(page.locator('.cell.path')).toHaveCount(27)
})

// Test 2
test('the Locked goal map shows No path found', async ({ page }) => {
    await page.goto('/')
    await page.getByRole('button', { name: /Locked goal/ }).click()
    await expect(page.locator('.grid .cell')).toHaveCount(15 * 25)

    await page.locator('.slider').fill('10')
    await page.getByRole('button', { name: 'Run', exact: true }).click()

    await expect(stat(page, 'Status')).toHaveText('No path found')
    await expect(stat(page, 'Path length')).toHaveText('-')
    await expect(page.locator('.cell.path')).toHaveCount(0)
})

// Test 3
test('the algorithm menu works with the mouse and the keyboard', async ({ page }) => {
    await page.goto('/')
    const menu = page.getByRole('combobox', { name: 'Algorithm', exact: true })
    await expect(menu).toHaveText('BFS')

    await menu.click()
    await expect(page.getByRole('option')).toHaveCount(4)
    await page.getByRole('option', { name: 'A*', exact: true }).click()
    await expect(menu).toHaveText('A*')
    await expect(page.getByRole('listbox')).toHaveCount(0)

    // Up from A* goes to Dijkstra
    await menu.focus()
    await page.keyboard.press('ArrowDown')
    await page.keyboard.press('ArrowUp')
    await page.keyboard.press('Enter')
    await expect(menu).toHaveText('Dijkstra')

    // The mouse is still where A* was clicked, so the list opens under it. As long as the mouse does not move,
    // the highlight stays on Dijkstra. The wait gives the browser time to notice what is under the mouse
    await page.keyboard.press('ArrowDown')
    await page.waitForTimeout(300)
    await expect(page.locator('.dropdown-option.active')).toHaveText('Dijkstra')

    // Escape closes the list without changing the choice
    await page.keyboard.press('ArrowDown')
    await page.keyboard.press('Escape')
    await expect(page.getByRole('listbox')).toHaveCount(0)
    await expect(menu).toHaveText('Dijkstra')

    // The click that closes the list does not draw a wall
    const walls = await page.locator('.cell.wall').count()
    await menu.click()
    await cell(page, 2, 2).click({ force: true })
    await expect(page.getByRole('listbox')).toHaveCount(0)
    await expect(page.locator('.cell.wall')).toHaveCount(walls)
})

// Test 4
test('the theme follows the system first, then the saved choice', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'dark' })
    await page.goto('/')
    const html = page.locator('html')
    const darkTheme = page.getByRole('switch', { name: 'Dark theme' })
    await expect(html).toHaveAttribute('data-theme', 'dark')
    await expect(darkTheme).toBeChecked()

    await darkTheme.click()
    await expect(html).toHaveAttribute('data-theme', 'light')
    await expect(darkTheme).not.toBeChecked()

    // The saved choice wins over the dark system setting
    await page.reload()
    await expect(html).toHaveAttribute('data-theme', 'light')
    await expect(darkTheme).not.toBeChecked()
})

test.describe('on the first visit', () => {
    test.use({ storageState: { cookies: [], origins: [] } })

    // Test 5
    test('the guide opens by itself, can be skipped, and the book button opens it again', async ({ page }) => {
        await page.goto('/')
        const guide = page.getByRole('dialog')
        await expect(guide).toContainText('Step 1 of 10')

        await guide.getByRole('button', { name: 'Next' }).click()
        await expect(guide).toContainText('Step 2 of 10')
        await guide.getByRole('button', { name: 'Back' }).click()
        await expect(guide).toContainText('Step 1 of 10')
        await guide.getByRole('button', { name: 'Skip' }).click()
        await expect(guide).toHaveCount(0)

        // It does not open by itself a second time
        await page.reload()
        await expect(page.getByRole('button', { name: 'Run', exact: true })).toBeVisible()
        await expect(guide).toHaveCount(0)

        // The book button starts it again from the first step, and the last step has Finish
        await page.getByRole('button', { name: 'Open the guide' }).click()
        await expect(guide).toContainText('Step 1 of 10')
        for (let step = 2; step <= 10; step++) {
            await guide.getByRole('button', { name: 'Next' }).click()
            await expect(guide).toContainText(`Step ${step} of 10`)
        }
        await guide.getByRole('button', { name: 'Finish' }).click()
        await expect(guide).toHaveCount(0)

        // Escape closes it too
        await page.getByRole('button', { name: 'Open the guide' }).click()
        await page.keyboard.press('Escape')
        await expect(guide).toHaveCount(0)
    })
})

// Test 6
test('Space runs, pauses and resumes, R resets and the number keys pick the algorithm', async ({ page }) => {
    await page.goto('/')
    const status = stat(page, 'Status')
    // The slowest speed, so the search is still going between the key presses
    await page.locator('.slider').fill('1')

    await page.keyboard.press('Space')
    await expect(status).toHaveText('Searching')
    await page.keyboard.press('Space')
    await expect(status).toHaveText('Paused')
    await page.keyboard.press('Space')
    await expect(status).toHaveText('Searching')
    await page.keyboard.press('r')
    await expect(status).toHaveText('Ready')

    await page.keyboard.press('3')
    await expect(page.getByRole('combobox', { name: 'Algorithm', exact: true })).toHaveText('Dijkstra')

    // After a click on Run the button has the focus. Space still pauses, it does not press Run again
    await page.getByRole('button', { name: 'Run', exact: true }).click()
    await page.keyboard.press('Space')
    await expect(status).toHaveText('Paused')
})
