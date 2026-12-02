import { createGrid, isSamePosition, toggleWall } from './grid'
import type { Grid, GridMap, Position } from './types'

export type Tool = 'wall' | 'start' | 'goal'

export function setWall(map: GridMap, position: Position, isWall: boolean): GridMap {
    if (isSamePosition(position, map.start) || isSamePosition(position, map.goal)) return map
    if (map.grid[position.row][position.col].isWall === isWall) return map

    return { ...map, grid: toggleWall(map.grid, position) }
}

export function moveStart(map: GridMap, position: Position): GridMap {
    if (isSamePosition(position, map.goal)) return map

    return { ...map, grid: clearWall(map, position), start: position }
}

export function moveGoal(map: GridMap, position: Position): GridMap {
    if (isSamePosition(position, map.start)) return map

    return { ...map, grid: clearWall(map, position), goal: position }
}

export function createEmptyMap(rows: number, cols: number): GridMap {
    return {
        grid: createGrid(rows, cols),
        start: { row: 0, col: 0 },
        goal: { row: rows - 1, col: cols - 1 },
    }
}

export function resizeMap(map: GridMap, rows: number, cols: number): GridMap {
    const start = moveInside(map.start, rows, cols)
    let goal = moveInside(map.goal, rows, cols)

    if (isSamePosition(start, goal)) {
        const corner = { row: rows - 1, col: cols - 1 }
        goal = isSamePosition(start, corner) ? { row: 0, col: 0 } : corner
    }

    const walls: Position[] = []
    for (const line of map.grid) {
        for (const cell of line) {
            if (!cell.isWall || cell.row >= rows || cell.col >= cols) continue
            if (isSamePosition(cell, start) || isSamePosition(cell, goal)) continue
            walls.push({ row: cell.row, col: cell.col })
        }
    }

    return { grid: createGrid(rows, cols, walls), start, goal }
}

function moveInside(position: Position, rows: number, cols: number): Position {
    return { row: Math.min(position.row, rows - 1), col: Math.min(position.col, cols - 1) }
}

function clearWall(map: GridMap, position: Position): Grid {
    const isWall = map.grid[position.row][position.col].isWall
    return isWall ? toggleWall(map.grid, position) : map.grid
}
