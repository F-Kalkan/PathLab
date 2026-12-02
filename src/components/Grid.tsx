import { isSamePosition } from '../grid/grid'
import type { GridCell, Position } from '../grid/types'
import { Cell, type CellKind } from './Cell'

function cellKind(cell: GridCell, start: Position, goal: Position): CellKind {
    if (isSamePosition(cell, start)) return 'start'
    if (isSamePosition(cell, goal)) return 'goal'
    if (cell.isWall) return 'wall'
    return 'empty'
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
    return (
        <div
            className="grid"
            style={{ gridTemplateColumns: `repeat(${grid[0].length}, 28px)` }}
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
