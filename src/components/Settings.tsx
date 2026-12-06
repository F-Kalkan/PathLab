import type { Theme } from '../hooks/useTheme'

type SettingsProps = {
    theme: Theme
    onToggleTheme: () => void
    onOpenGuide: () => void
}

function BookIcon() {
    return (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" aria-hidden="true">
            <path d="M12 6.5C10 5 7 4.5 3.5 5v13c3.5-.5 6.5 0 8.5 1.5 2-1.5 5-2 8.5-1.5V5C17 4.5 14 5 12 6.5Z" />
            <path d="M12 6.5v13" />
        </svg>
    )
}

function MoonIcon() {
    return (
        <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M10.1 4.23A8 8 0 1 0 19.77 13.9A7 7 0 0 1 10.1 4.23Z" fill="currentColor" />
        </svg>
    )
}

function SunIcon() {
    return (
        <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
            <circle cx="12" cy="12" r="4" fill="currentColor" />
            <path
                d="M12 2.5v2.5M12 19v2.5M2.5 12H5M19 12h2.5M5.28 5.28l1.77 1.77M16.95 16.95l1.77 1.77M5.28 18.72l1.77-1.77M16.95 7.05l1.77-1.77"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
            />
        </svg>
    )
}

// The buttons above the results, for settings of the page itself
export function Settings({ theme, onToggleTheme, onOpenGuide }: SettingsProps) {
    const isDark = theme === 'dark'

    // A switch with both icons, so it is clear which theme is on: the knob sits on the sun or on the moon
    return (
        <div className="settings" data-guide="settings">
            <button className="round-button" onClick={onOpenGuide} aria-label="Open the guide" title="Open the guide">
                <BookIcon />
            </button>
            <button
                className="theme-switch"
                role="switch"
                aria-checked={isDark}
                aria-label="Dark theme"
                title={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
                onClick={onToggleTheme}
            >
                <span className="theme-knob" />
                <span className={isDark ? 'theme-icon' : 'theme-icon active'}><SunIcon /></span>
                <span className={isDark ? 'theme-icon active' : 'theme-icon'}><MoonIcon /></span>
            </button>
        </div>
    )
}
