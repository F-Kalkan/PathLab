import type { PlaybackState } from '../playback/playbackReducer'

type ActionBarProps = {
    status: PlaybackState['status']
    speed: number
    onRun: () => void
    onPause: () => void
    onResume: () => void
    onReset: () => void
    onClear: () => void
    onSampleMap: () => void
    onSpeedChange: (speed: number) => void
}

export function ActionBar(props: ActionBarProps) {
    const { status, speed } = props

    return (
        <div className="actions">
            <div className="group">
                <button className="button primary" onClick={props.onRun}>Run</button>
                <button className="button" onClick={props.onPause} disabled={status !== 'running'}>Pause</button>
                <button className="button" onClick={props.onResume} disabled={status !== 'paused'}>Resume</button>
                <button className="button" onClick={props.onReset} disabled={status === 'idle'}>Reset</button>
            </div>
            <div className="group">
                <button className="button" onClick={props.onClear}>Clear</button>
                <button className="button" onClick={props.onSampleMap}>Sample Map</button>
            </div>
            <label className="label">
                Speed
                <input
                    className="slider"
                    type="range"
                    min={1}
                    max={10}
                    value={speed}
                    onChange={e => props.onSpeedChange(Number(e.target.value))}
                />
            </label>
        </div>
    )
}
