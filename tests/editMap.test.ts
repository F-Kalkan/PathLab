import { expect, test } from 'vitest'
import { createEmptyMap, moveGoal, moveStart, resizeMap, setWall } from '../src/grid/editMap'
import { parseMap } from '../src/grid/parseMap'

const map = parseMap(`
    S.#
    ...
    ..G
`)

// Test 1
test('setWall draws and erases a wall', () => {
    const drawn = setWall(map, { row: 1, col: 1 }, true)
    const erased = setWall(drawn, { row: 1, col: 1 }, false)
    expect(drawn.grid[1][1].isWall).toBe(true)
    expect(erased.grid[1][1].isWall).toBe(false)
})

// Test 2
test('setWall does not put a wall on start or goal', () => {
    expect(setWall(map, { row: 0, col: 0 }, true)).toBe(map)
    expect(setWall(map, { row: 2, col: 2 }, true)).toBe(map)
})

// Test 3
test('moveStart moves the start and removes a wall under it', () => {
    const moved = moveStart(map, { row: 0, col: 2 })
    expect(moved.start).toEqual({ row: 0, col: 2 })
    expect(moved.grid[0][2].isWall).toBe(false)
})

// Test 4
test('moveStart does not move the start onto the goal', () => {
    expect(moveStart(map, { row: 2, col: 2 })).toBe(map)
})

// Test 5
test('moveGoal moves the goal and removes a wall under it', () => {
    const moved = moveGoal(map, { row: 0, col: 2 })
    expect(moved.goal).toEqual({ row: 0, col: 2 })
    expect(moved.grid[0][2].isWall).toBe(false)
})

// Test 6
test('moveGoal does not move the goal onto the start', () => {
    expect(moveGoal(map, { row: 0, col: 0 })).toBe(map)
})

// Test 7
test('createEmptyMap puts the start top left and the goal bottom right', () => {
    const empty = createEmptyMap(4, 6)
    expect(empty.grid.length).toBe(4)
    expect(empty.grid[0].length).toBe(6)
    expect(empty.start).toEqual({ row: 0, col: 0 })
    expect(empty.goal).toEqual({ row: 3, col: 5 })
})

// Test 8
test('resizeMap keeps the walls that still fit', () => {
    const bigger = resizeMap(map, 4, 4)
    const smaller = resizeMap(map, 2, 2)
    expect(bigger.grid.length).toBe(4)
    expect(bigger.grid[0][2].isWall).toBe(true)
    expect(smaller.grid[0].length).toBe(2)
})

// Test 9
test('resizeMap moves the start and goal inside the new grid', () => {
    const smaller = resizeMap(map, 2, 3)
    expect(smaller.start).toEqual({ row: 0, col: 0 })
    expect(smaller.goal).toEqual({ row: 1, col: 2 })
})

// Test 10
test('resizeMap keeps the start and goal on different cells', () => {
    const cornerMap = parseMap(`
        ...
        ...
        .SG
    `)
    const smaller = resizeMap(cornerMap, 2, 2)
    expect(smaller.start).toEqual({ row: 1, col: 1 })
    expect(smaller.goal).toEqual({ row: 0, col: 0 })
})

// Test 11
test('resizeMap removes a wall that ends up under the start', () => {
    const wallMap = parseMap(`
        ..#S
        ....
        G...
    `)
    const smaller = resizeMap(wallMap, 3, 3)
    expect(smaller.start).toEqual({ row: 0, col: 2 })
    expect(smaller.grid[0][2].isWall).toBe(false)
})
