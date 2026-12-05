import { useState } from 'react'

export type Theme = 'dark' | 'light'

// index.html picks the first theme before the page is drawn, so the page never flashes in the wrong colors.
// This hook starts from that choice and saves the new one when the user switches.
export function useTheme() {
    const [theme, setTheme] = useState<Theme>(() => (document.documentElement.dataset.theme === 'light' ? 'light' : 'dark'))

    function toggleTheme() {
        const next = theme === 'dark' ? 'light' : 'dark'
        document.documentElement.dataset.theme = next
        localStorage.setItem('pathlab-theme', next)
        setTheme(next)
    }

    return { theme, toggleTheme }
}
