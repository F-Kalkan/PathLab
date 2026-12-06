import { algorithmNames } from '../algorithms/algorithmInfo'
import type { AlgorithmName } from '../grid/types'
import type { PlaybackState } from '../playback/playbackReducer'

export type Shortcut =
    | { type: 'run' }
    | { type: 'pause' }
    | { type: 'resume' }
    | { type: 'reset' }
    | { type: 'algorithm'; algorithm: AlgorithmName }

// What a key does right now, or null when it does nothing
export function shortcutFor(key: string, status: PlaybackState['status'], algorithm: AlgorithmName): Shortcut | null {
    // Space does the job of the first button under the map that can be pressed
    if (key === ' ') {
        if (status === 'running') return { type: 'pause' }
        if (status === 'paused') return { type: 'resume' }
        return { type: 'run' }
    }

    // Before a run there is nothing to reset, like the Reset button
    if (key === 'r' || key === 'R') return status === 'idle' ? null : { type: 'reset' }

    // 1, 2, 3 and 4 pick the algorithms in the order of the menu. Any other key gives undefined here
    const picked: AlgorithmName | undefined = algorithmNames[Number(key) - 1]
    if (picked === undefined || picked === algorithm) return null
    return { type: 'algorithm', algorithm: picked }
}
