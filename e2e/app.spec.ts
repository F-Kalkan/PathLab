import { expect, test, type Locator, type Page } from '@playwright/test'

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

    // Escape closes the list without changing the choice
    await page.keyboard.press('ArrowDown')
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
