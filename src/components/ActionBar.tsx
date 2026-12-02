type ActionBarProps = {
    onRun: () => void
    onClear: () => void
    onSampleMap: () => void
}

export function ActionBar({ onRun, onClear, onSampleMap }: ActionBarProps) {
    return (
        <div className="actions">
            <button className="button primary" onClick={onRun}>Run</button>
            <button className="button" onClick={onClear}>Clear</button>
            <button className="button" onClick={onSampleMap}>Sample Map</button>
        </div>
    )
}
