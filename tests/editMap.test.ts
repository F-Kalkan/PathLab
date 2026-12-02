import { expect, test } from 'vitest'
import { moveGoal, moveStart, setWall } from '../src/grid/editMap'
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
