import type { Tool } from '../grid/editMap'
import type { AlgorithmName } from '../grid/types'

type ControlsProps = {
    algorithm: AlgorithmName
    tool: Tool
    rows: number
    cols: number
    onAlgorithmChange: (algorithm: AlgorithmName) => void
    onToolChange: (tool: Tool) => void
    onSizeChange: (rows: number, cols: number) => void
}

const algorithms: { value: AlgorithmName; label: string }[] = [
    { value: 'bfs', label: 'BFS' },
    { value: 'dfs', label: 'DFS' },
    { value: 'dijkstra', label: 'Dijkstra' },
    { value: 'astar', label: 'A*' },
]

const tools: { value: Tool; label: string }[] = [
    { value: 'wall', label: 'Wall' },
    { value: 'start', label: 'Start' },
    { value: 'goal', label: 'Goal' },
]

const sizes = [10, 15, 20, 25, 30, 35, 40]

export function Controls({ algorithm, tool, rows, cols, onAlgorithmChange, onToolChange, onSizeChange }: ControlsProps) {
    return (
        <div className="controls">
            <div className="group">
                <label className="label">
                    Algorithm
                    <select
                        className="select"
                        value={algorithm}
                        onChange={e => onAlgorithmChange(e.target.value as AlgorithmName)}
                    >
                        {algorithms.map(a => <option key={a.value} value={a.value}>{a.label}</option>)}
                    </select>
                </label>
            </div>
            <div className="group">
                <span className="label">Tool</span>
                {tools.map(t => (
                    <button
                        key={t.value}
                        className={t.value === tool ? 'button active' : 'button'}
                        onClick={() => onToolChange(t.value)}
                    >
                        {t.label}
                    </button>
                ))}
            </div>
            <div className="group">
                <label className="label">
                    Rows
                    <select className="select" value={rows} onChange={e => onSizeChange(Number(e.target.value), cols)}>
                        {sizes.map(size => <option key={size} value={size}>{size}</option>)}
                    </select>
                </label>
                <label className="label">
                    Columns
                    <select className="select" value={cols} onChange={e => onSizeChange(rows, Number(e.target.value))}>
                        {sizes.map(size => <option key={size} value={size}>{size}</option>)}
                    </select>
                </label>
            </div>
        </div>
    )
}
