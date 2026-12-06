import { useEffect } from 'react'

// Calls onKey for the keys pressed anywhere on the page while enabled is true.
// onKey returns true when it used the key, then the browser does not use it too, for example to scroll on Space.
export function useKeyboardShortcuts(enabled: boolean, onKey: (key: string) => boolean) {
    useEffect(() => {
        if (!enabled) return

        function handleKeyDown(e: KeyboardEvent) {
            // Keys with Ctrl, Alt or Cmd belong to the browser, and a key that is held down would repeat
            if (e.ctrlKey || e.altKey || e.metaKey || e.repeat || e.defaultPrevented) return
            const target = e.target instanceof Element ? e.target : null
            // An open or focused menu uses the keys itself
            if (target?.closest('[role="combobox"]')) return
            // Space presses the button that has the focus, so it is left alone there. The buttons under the map
            // are different: after a click on Run, Space should pause, not press Run again
            if (e.key === ' ' && target?.closest('button') && !target.closest('.actions')) return
            if (onKey(e.key)) e.preventDefault()
        }

        document.addEventListener('keydown', handleKeyDown)
        return () => document.removeEventListener('keydown', handleKeyDown)
    }, [enabled, onKey])
}
