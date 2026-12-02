export type CellKind = 'empty' | 'wall' | 'start' | 'goal'

type CellProps = {
    kind: CellKind
    onClick: () => void
}

export function Cell({ kind, onClick }: CellProps) {
    return <div className={`cell ${kind}`} onClick={onClick}></div>
}