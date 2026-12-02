type ActionBarProps = {
    onClear: () => void
    onSampleMap: () => void
}

export function ActionBar({ onClear, onSampleMap }: ActionBarProps) {
    return (
        <div className="actions">
            <button className="button" onClick={onClear}>Clear</button>
            <button className="button" onClick={onSampleMap}>Sample Map</button>
        </div>
    )
}
