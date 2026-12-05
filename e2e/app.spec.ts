import { expect, test, type Locator, type Page } from '@playwright/test'

// The cells are drawn row by row, so the cell at (row, col) is number row * cols + col
function cell(page: Page, row: number, col: number, cols = 20): Locator {
    return page.locator('.grid .cell').nth(row * cols + col)
}

// The value next to a label in the results panel, for example stat(page, 'Status')
function stat(page: Page, label: string): Locator {
    return page.locator('.stat', { hasText: label }).locator('span').last()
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
    await page.getByLabel('Rows').selectOption('10')
    await page.getByLabel('Columns').selectOption('20')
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
