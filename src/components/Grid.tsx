import { toCellId } from '../grid/cellId'
import { isSamePosition } from '../grid/grid'
import type { CellId, GridCell, Position } from '../grid/types'
import { Cell, type CellKind } from './Cell'

type GridProps = {
    grid: GridCell[][]
    start: Position
    goal: Position
    visited: Set<CellId>
    path: Set<CellId>
    onCellMouseDown: (position: Position) => void
    onCellMouseEnter: (position: Position) => void
    onStopDrawing: () => void
}

// The grid stays within 640 pixels, with a 2 pixel gap between cells
function cellSize(rows: number, cols: number): number {
    const count = Math.max(rows, cols)
    return Math.min(28, Math.floor((640 - 2 * (count - 1)) / count))
}

export function Grid({ grid, start, goal, visited, path, onCellMouseDown, onCellMouseEnter, onStopDrawing }: GridProps) {
    const size = cellSize(grid.length, grid[0].length)

    function cellKind(cell: GridCell): CellKind {
        if (isSamePosition(cell, start)) return 'start'
        if (isSamePosition(cell, goal)) return 'goal'
        if (cell.isWall) return 'wall'
        if (path.has(toCellId(cell))) return 'path'
        if (visited.has(toCellId(cell))) return 'visited'
        return 'empty'
    }

    return (
        <div
            className="grid"
            style={{ gridTemplateColumns: `repeat(${grid[0].length}, ${size}px)`, gridAutoRows: `${size}px` }}
            onMouseUp={onStopDrawing}
            onMouseLeave={onStopDrawing}
        >
            {grid.map(row =>
                row.map(cell => (
                    <Cell
                        key={toCellId(cell)}
                        kind={cellKind(cell)}
                        onMouseDown={() => onCellMouseDown({ row: cell.row, col: cell.col })}
                        onMouseEnter={() => onCellMouseEnter({ row: cell.row, col: cell.col })}
                    />
                ))
            )}
        </div>
    )
}
