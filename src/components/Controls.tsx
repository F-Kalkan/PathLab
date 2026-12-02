import type { Tool } from '../grid/editMap'

type ControlsProps = {
    tool: Tool
    onToolChange: (tool: Tool) => void
}

const tools: { value: Tool; label: string }[] = [
    { value: 'wall', label: 'Wall' },
    { value: 'start', label: 'Start' },
    { value: 'goal', label: 'Goal' },
]

export function Controls({ tool, onToolChange }: ControlsProps) {
    return (
        <div className="controls">
            <span className="label">Tool</span>
            {tools.map(t => (
                <button
                    key={t.value}
                    className={t.value === tool ? 'tool active' : 'tool'}
                    onClick={() => onToolChange(t.value)}
                >
                    {t.label}
                </button>
            ))}
        </div>
    )
}
