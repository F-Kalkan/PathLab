import type { PlaybackState } from '../playback/playbackReducer'

type ActionBarProps = {
    status: PlaybackState['status']
    speed: number
    onRun: () => void
    onPause: () => void
    onResume: () => void
    onReset: () => void
    onClear: () => void
    onSpeedChange: (speed: number) => void
}

export function ActionBar(props: ActionBarProps) {
    const { status, speed } = props

    // The tooltips name the key that does the same thing
    return (
        <div className="toolbar actions" data-guide="actions">
            <button className="button primary" onClick={props.onRun} title="Run (Space)" aria-keyshortcuts="Space" data-guide="run">
                Run
            </button>
            <button className="button" onClick={props.onPause} disabled={status !== 'running'} title="Pause (Space)" aria-keyshortcuts="Space">
                Pause
            </button>
            <button className="button" onClick={props.onResume} disabled={status !== 'paused'} title="Resume (Space)" aria-keyshortcuts="Space">
                Resume
            </button>
            <button className="button" onClick={props.onReset} disabled={status === 'idle'} title="Reset (R)" aria-keyshortcuts="R">
                Reset
            </button>
            <span className="divider" />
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
            <span className="divider" />
            <button className="button" onClick={props.onClear}>Clear</button>
        </div>
    )
}
