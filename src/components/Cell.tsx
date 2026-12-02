export type CellKind = 'empty' | 'wall' | 'start' | 'goal' | 'visited' | 'path'

type CellProps = {
    kind: CellKind
    onMouseDown: () => void
    onMouseEnter: () => void
}

const labels: Partial<Record<CellKind, string>> = {
    start: 'S',
    goal: 'G',
}

export function Cell({ kind, onMouseDown, onMouseEnter }: CellProps) {
    return (
        <div className={`cell ${kind}`} onMouseDown={onMouseDown} onMouseEnter={onMouseEnter}>
            {labels[kind]}
        </div>
    )
}
