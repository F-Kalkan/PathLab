import { algorithmInfo } from '../algorithms/algorithmInfo'
import type { AlgorithmName } from '../grid/types'
import type { PlaybackState } from '../playback/playbackReducer'

type StatsProps = {
    algorithm: AlgorithmName
    playback: PlaybackState
}

const legend = [
    { kind: 'start', label: 'Start' },
    { kind: 'goal', label: 'Goal' },
    { kind: 'empty', label: 'Empty' },
    { kind: 'wall', label: 'Wall' },
    { kind: 'visited', label: 'Visited' },
    { kind: 'path', label: 'Path' },
]

function statusText(playback: PlaybackState): string {
    switch (playback.status) {
        case 'idle': return 'Ready'
        case 'running': return 'Searching'
        case 'paused': return 'Paused'
        case 'finished': return playback.result?.found ? 'Path found' : 'No path found'
    }
}

export function Stats({ algorithm, playback }: StatsProps) {
    const { status, step, result } = playback
    const isFinished = status === 'finished' && result !== null
    const visited = result ? Math.min(step, result.visitedOrder.length) : null
    const pathLength = isFinished && result.found ? result.pathLength : null
    const pathCost = isFinished ? result.pathCost : null
    const noPath = isFinished && !result.found
    const found = isFinished && result.found

    return (
        <div className="stats" data-guide="results">
            <h2 className="stats-title">Results</h2>
            <div className="stat">
                <span>Algorithm</span>
                <span>{algorithmInfo[algorithm].label}</span>
            </div>
            <div className="stat">
                <span>Visited cells</span>
                <span>{visited ?? '-'}</span>
            </div>
            <div className="stat">
                <span>Path length</span>
                <span>{pathLength ?? '-'}</span>
            </div>
            <div className="stat">
                <span>Path cost</span>
                <span>{pathCost ?? '-'}</span>
            </div>
            <div className="stat">
                <span>Status</span>
                <span className={noPath ? 'no-path' : found ? 'found' : ''}>{statusText(playback)}</span>
            </div>
            <p className="note">{algorithmInfo[algorithm].note}</p>
            <div className="legend">
                {legend.map(item => (
                    <span key={item.kind}>
                        <span className={`swatch ${item.kind}`} />
                        {item.label}
                    </span>
                ))}
            </div>
        </div>
    )
}
