import { useEffect, useReducer } from 'react'
import type { SearchResult } from '../grid/types'
import { playbackReducer, playbackStartState } from '../playback/playbackReducer'

export function useAnimationController(delay: number, stepsPerTick: number) {
    const [state, dispatch] = useReducer(playbackReducer, playbackStartState)

    useEffect(() => {
        if (state.status !== 'running') return

        const timer = setInterval(() => {
            for (let i = 0; i < stepsPerTick; i++) dispatch({ type: 'tick' })
        }, delay)
        return () => clearInterval(timer)
    }, [state.status, delay, stepsPerTick])

    return {
        state,
        run: (result: SearchResult) => dispatch({ type: 'run', result }),
        pause: () => dispatch({ type: 'pause' }),
        resume: () => dispatch({ type: 'resume' }),
        reset: () => dispatch({ type: 'reset' }),
        cancel: () => dispatch({ type: 'mapChanged' }),
    }
}
