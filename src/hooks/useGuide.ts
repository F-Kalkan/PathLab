import { useState } from 'react'

const seenKey = 'pathlab-guide-seen'

// The guide opens by itself on the first visit. Closing it in any way counts as seen,
// and the book button above the results opens it again.
export function useGuide() {
    const [isOpen, setIsOpen] = useState(() => localStorage.getItem(seenKey) !== 'true')

    function openGuide() {
        setIsOpen(true)
    }

    function closeGuide() {
        localStorage.setItem(seenKey, 'true')
        setIsOpen(false)
    }

    return { isOpen, openGuide, closeGuide }
}
