import { isSamePosition } from '../grid/grid'
import type { GridCell, Position } from '../grid/types'
import { Cell, type CellKind } from './Cell'

function cellKind(cell: GridCell, start: Position, goal: Position): CellKind {
    if (isSamePosition(cell, start)) return 'start'
    if (isSamePosition(cell, goal)) return 'goal'
    if (cell.isWall) return 'wall'
    return 'empty'
}

function cellSize(rows: number, cols: number): number {
    return Math.min(28, Math.floor(640 / Math.max(rows, cols)))
}

type GridProps = {
    grid: GridCell[][]
    start: Position
    goal: Position
    onCellMouseDown: (position: Position) => void
    onCellMouseEnter: (position: Position) => void
    onStopDrawing: () => void
}

export function Grid({ grid, start, goal, onCellMouseDown, onCellMouseEnter, onStopDrawing }: GridProps) {
    const size = cellSize(grid.length, grid[0].length)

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
                        key={`${cell.row},${cell.col}`}
                        kind={cellKind(cell, start, goal)}
                        onMouseDown={() => onCellMouseDown({ row: cell.row, col: cell.col })}
                        onMouseEnter={() => onCellMouseEnter({ row: cell.row, col: cell.col })}
                    />
                ))
            )}
        </div>
    )
}
