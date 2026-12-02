export type CellKind = 'empty' | 'wall' | 'start' | 'goal'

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
