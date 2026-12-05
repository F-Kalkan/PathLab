import { expect, test } from 'vitest'
import { algorithmNames } from '../src/algorithms/algorithmInfo'
import { runPathfinding } from '../src/algorithms/runPathfinding'
import { sampleMaps } from '../src/grid/sampleMaps'
import type { AlgorithmName } from '../src/grid/types'

function run(name: string, algorithm: AlgorithmName) {
    const sample = sampleMaps.find(s => s.name === name)
    if (sample === undefined) throw new Error(`No sample map called ${name}`)
    const { grid, start, goal } = sample.map
    return runPathfinding(algorithm, grid, start, goal)
}

// Test 1
test('every sample map has a size the Rows and Columns menus offer', () => {
    for (const sample of sampleMaps) {
        for (const size of [sample.map.grid.length, sample.map.grid[0].length]) {
            expect(size % 5).toBe(0)
            expect(size).toBeGreaterThanOrEqual(10)
            expect(size).toBeLessThanOrEqual(40)
        }
    }
})

// Test 2
test('on Scattered walls, DFS finds a longer path than BFS', () => {
    expect(run('Scattered walls', 'dfs').pathLength).toBeGreaterThan(run('Scattered walls', 'bfs').pathLength)
})

// Test 3
test('on Open field, A* visits fewer cells than BFS and finds a path just as short', () => {
    const bfs = run('Open field', 'bfs')
    const astar = run('Open field', 'astar')
    expect(astar.visitedOrder.length).toBeLessThan(bfs.visitedOrder.length)
    expect(astar.pathLength).toBe(bfs.pathLength)
})

// Test 4
test('on Locked goal, no algorithm finds a path', () => {
    for (const algorithm of algorithmNames) {
        expect(run('Locked goal', algorithm).found).toBe(false)
    }
})

// Test 5
test('on Maze, A* visits fewer cells than BFS for the same path, and DFS finds a longer path', () => {
    const bfs = run('Maze', 'bfs')
    const astar = run('Maze', 'astar')
    const dfs = run('Maze', 'dfs')
    expect(astar.pathLength).toBe(bfs.pathLength)
    expect(astar.visitedOrder.length).toBeLessThan(bfs.visitedOrder.length)
    expect(dfs.pathLength).toBeGreaterThan(bfs.pathLength)
})
