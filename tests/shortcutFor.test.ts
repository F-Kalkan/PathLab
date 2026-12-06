import { expect, test } from 'vitest'
import { shortcutFor } from '../src/shortcuts/shortcutFor'

// Test 1
test('Space runs the search before a run and again after one', () => {
    expect(shortcutFor(' ', 'idle', 'bfs')).toEqual({ type: 'run' })
    expect(shortcutFor(' ', 'finished', 'bfs')).toEqual({ type: 'run' })
})

// Test 2
test('Space pauses a running search and resumes a paused one', () => {
    expect(shortcutFor(' ', 'running', 'bfs')).toEqual({ type: 'pause' })
    expect(shortcutFor(' ', 'paused', 'bfs')).toEqual({ type: 'resume' })
})

// Test 3
test('R resets once there is a run, with or without Shift', () => {
    expect(shortcutFor('r', 'running', 'bfs')).toEqual({ type: 'reset' })
    expect(shortcutFor('r', 'paused', 'bfs')).toEqual({ type: 'reset' })
    expect(shortcutFor('R', 'finished', 'bfs')).toEqual({ type: 'reset' })
})

// Test 4
test('R does nothing before a run', () => {
    expect(shortcutFor('r', 'idle', 'bfs')).toBeNull()
})

// Test 5
test('the keys 1 to 4 pick the algorithms in the order of the menu', () => {
    expect(shortcutFor('1', 'idle', 'astar')).toEqual({ type: 'algorithm', algorithm: 'bfs' })
    expect(shortcutFor('2', 'idle', 'bfs')).toEqual({ type: 'algorithm', algorithm: 'dfs' })
    expect(shortcutFor('3', 'running', 'bfs')).toEqual({ type: 'algorithm', algorithm: 'dijkstra' })
    expect(shortcutFor('4', 'finished', 'bfs')).toEqual({ type: 'algorithm', algorithm: 'astar' })
})

// Test 6
test('the key of the algorithm that is already picked does nothing', () => {
    expect(shortcutFor('1', 'idle', 'bfs')).toBeNull()
})

// Test 7
test('other keys do nothing', () => {
    for (const key of ['0', '5', 'x', 'Enter', 'Escape', 'ArrowUp']) {
        expect(shortcutFor(key, 'running', 'bfs')).toBeNull()
    }
})
