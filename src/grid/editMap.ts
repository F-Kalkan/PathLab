import { isSamePosition, toggleWall } from './grid'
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

function clearWall(map: GridMap, position: Position): Grid {
    const isWall = map.grid[position.row][position.col].isWall
    return isWall ? toggleWall(map.grid, position) : map.grid
}
