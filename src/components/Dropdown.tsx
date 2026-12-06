import { useId, useState, type KeyboardEvent } from 'react'

export type DropdownOption<T> = { value: T; label: string }

type DropdownProps<T> = {
    label: string
    value: T
    options: DropdownOption<T>[]
    onChange: (value: T) => void
}

// Works like a <select>, but the list is drawn by the page, so it can look like the rest of the app
export function Dropdown<T extends string | number>({ label, value, options, onChange }: DropdownProps<T>) {
    const [open, setOpen] = useState(false)
    // The option the arrow keys are on while the list is open
    const [active, setActive] = useState(0)
    const id = useId()

    const selected = Math.max(0, options.findIndex(option => option.value === value))
    // The button is as wide as the longest option, so it does not jump when the choice changes
    const width = Math.max(...options.map(option => option.label.length))

    function openList() {
        setActive(selected)
        setOpen(true)
    }

    function choose(index: number) {
        setOpen(false)
        if (index !== selected) onChange(options[index].value)
    }

    function handleKeyDown(e: KeyboardEvent) {
        if (!open) {
            if (e.key === 'ArrowDown' || e.key === 'ArrowUp' || e.key === 'Enter' || e.key === ' ') {
                e.preventDefault()
                openList()
            }
            return
        }
        switch (e.key) {
            case 'ArrowDown':
                setActive(Math.min(active + 1, options.length - 1))
                break
            case 'ArrowUp':
                setActive(Math.max(active - 1, 0))
                break
            case 'Home':
                setActive(0)
                break
            case 'End':
                setActive(options.length - 1)
                break
            case 'Enter':
            case ' ':
                choose(active)
                break
            case 'Escape':
                setOpen(false)
                break
            case 'Tab':
                setOpen(false)
                return
            default:
                return
        }
        e.preventDefault()
    }

    return (
        <div className="label">
            <span id={`${id}-label`}>{label}</span>
            {/* Catches the click that closes the list, so it does not draw a wall on the grid behind it */}
            {open && <div className="dropdown-backdrop" onMouseDown={e => { e.preventDefault(); setOpen(false) }} />}
            <div className={open ? 'dropdown open' : 'dropdown'}>
                <div
                    role="combobox"
                    tabIndex={0}
                    className="dropdown-button"
                    aria-labelledby={`${id}-label`}
                    aria-haspopup="listbox"
                    aria-expanded={open}
                    aria-controls={`${id}-list`}
                    aria-activedescendant={open ? `${id}-option-${active}` : undefined}
                    onClick={() => (open ? setOpen(false) : openList())}
                    onKeyDown={handleKeyDown}
                    onBlur={() => setOpen(false)}
                >
                    <span style={{ minWidth: `${width}ch` }}>{options[selected].label}</span>
                    <svg className="chevron" width="10" height="6" viewBox="0 0 10 6" aria-hidden="true">
                        <path d="M1 1l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                </div>
                {open && (
                    // preventDefault keeps the focus on the button when an option is clicked
                    <ul
                        id={`${id}-list`}
                        role="listbox"
                        aria-labelledby={`${id}-label`}
                        className="dropdown-list"
                        onMouseDown={e => e.preventDefault()}
                    >
                        {options.map((option, i) => (
                            <li
                                key={option.value}
                                id={`${id}-option-${i}`}
                                role="option"
                                aria-selected={i === selected}
                                className={i === active ? 'dropdown-option active' : 'dropdown-option'}
                                // Only a real mouse move changes the highlight. With mouseenter, a list opened
                                // with the keyboard under a still mouse would jump to the option under it
                                onMouseMove={() => setActive(i)}
                                onClick={() => choose(i)}
                            >
                                {option.label}
                            </li>
                        ))}
                    </ul>
                )}
            </div>
        </div>
    )
}
