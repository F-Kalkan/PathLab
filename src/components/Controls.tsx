import { algorithmInfo, algorithmNames } from '../algorithms/algorithmInfo'
import type { Tool } from '../grid/editMap'
import type { AlgorithmName } from '../grid/types'
import { Dropdown } from './Dropdown'

type ControlsProps = {
    algorithm: AlgorithmName
    tool: Tool
    rows: number
    cols: number
    onAlgorithmChange: (algorithm: AlgorithmName) => void
    onToolChange: (tool: Tool) => void
    onSizeChange: (rows: number, cols: number) => void
}

const tools: { value: Tool; label: string }[] = [
    { value: 'wall', label: 'Wall' },
    { value: 'start', label: 'Start' },
    { value: 'goal', label: 'Goal' },
]

const algorithmOptions = algorithmNames.map(name => ({ value: name, label: algorithmInfo[name].label }))

const sizeOptions = [10, 15, 20, 25, 30, 35, 40].map(size => ({ value: size, label: String(size) }))

export function Controls({ algorithm, tool, rows, cols, onAlgorithmChange, onToolChange, onSizeChange }: ControlsProps) {
    return (
        <div className="toolbar controls">
            <div data-guide="algorithm">
                <Dropdown label="Algorithm" value={algorithm} options={algorithmOptions} onChange={onAlgorithmChange} />
            </div>
            <span className="divider" />
            <div className="segmented" data-guide="tools">
                {tools.map(t => (
                    <button
                        key={t.value}
                        className={t.value === tool ? 'segment active' : 'segment'}
                        onClick={() => onToolChange(t.value)}
                    >
                        {t.label}
                    </button>
                ))}
            </div>
            <span className="divider" />
            <div className="size-menus" data-guide="size">
                <Dropdown label="Rows" value={rows} options={sizeOptions} onChange={newRows => onSizeChange(newRows, cols)} />
                <Dropdown label="Columns" value={cols} options={sizeOptions} onChange={newCols => onSizeChange(rows, newCols)} />
            </div>
        </div>
    )
}
