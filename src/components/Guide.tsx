import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { guideSteps } from '../guide/guideSteps'
import { placeCard, type Box, type Point } from '../guide/placeCard'

type GuideProps = {
    onClose: () => void
}

type Layout = {
    hole: Box | null
    card: Point
}

// The lit area is a little bigger than the part it shows
const holePadding = 6

function findTarget(target: string | undefined): Element | null {
    return target === undefined ? null : document.querySelector(`[data-guide="${target}"]`)
}

function holeAround(element: Element | null): Box | null {
    if (element === null) return null
    const r = element.getBoundingClientRect()
    return {
        left: r.left - holePadding,
        top: r.top - holePadding,
        width: r.width + 2 * holePadding,
        height: r.height + 2 * holePadding,
    }
}

// A step by step tour over the page: the screen goes dark, the part a step talks about stays lit,
// and a card next to it explains it
export function Guide({ onClose }: GuideProps) {
    const [index, setIndex] = useState(0)
    const [layout, setLayout] = useState<Layout | null>(null)
    const cardRef = useRef<HTMLDivElement>(null)
    const nextRef = useRef<HTMLButtonElement>(null)
    const step = guideSteps[index]
    const isLast = index === guideSteps.length - 1

    function next() {
        if (isLast) onClose()
        else setIndex(index + 1)
    }

    function back() {
        if (index > 0) setIndex(index - 1)
    }

    // A new step: scroll its part into view and put the focus on Next, so Enter moves on
    useLayoutEffect(() => {
        findTarget(guideSteps[index].target)?.scrollIntoView({ block: 'nearest' })
        nextRef.current?.focus()
    }, [index])

    // Measure the part and the card, then place them. This runs before the browser draws,
    // so the card never shows up in the wrong place. It runs again when the page scrolls or the window changes size.
    useLayoutEffect(() => {
        function update() {
            const card = cardRef.current
            if (card === null) return
            const hole = holeAround(findTarget(guideSteps[index].target))
            const size = { width: card.offsetWidth, height: card.offsetHeight }
            setLayout({ hole, card: placeCard(hole, size, { width: window.innerWidth, height: window.innerHeight }) })
        }

        update()
        window.addEventListener('resize', update)
        window.addEventListener('scroll', update, true)
        return () => {
            window.removeEventListener('resize', update)
            window.removeEventListener('scroll', update, true)
        }
    }, [index])

    // Escape closes the guide, the arrow keys go back and forward
    useEffect(() => {
        function handleKeyDown(e: KeyboardEvent) {
            if (e.key === 'Escape') onClose()
            else if (e.key === 'ArrowRight') next()
            else if (e.key === 'ArrowLeft') back()
        }
        document.addEventListener('keydown', handleKeyDown)
        return () => document.removeEventListener('keydown', handleKeyDown)
    })

    const hole = layout?.hole

    return (
        <div className="guide">
            {/* Catches every click on the page while the guide is open */}
            <div className="guide-blocker" />
            {hole ? (
                <div className="guide-hole" style={{ left: hole.left, top: hole.top, width: hole.width, height: hole.height }} />
            ) : (
                <div className="guide-dim" />
            )}
            <div
                ref={cardRef}
                className="guide-card"
                role="dialog"
                aria-modal="true"
                aria-labelledby="guide-title"
                // Until it is measured, the card is see-through. Not hidden, because a hidden button cannot take the focus
                style={layout ? { left: layout.card.left, top: layout.card.top } : { left: 0, top: 0, opacity: 0 }}
            >
                <p className="guide-progress">Step {index + 1} of {guideSteps.length}</p>
                <h2 id="guide-title" className="guide-title">{step.title}</h2>
                <p className="guide-text">{step.text}</p>
                <div className="guide-buttons">
                    {!isLast && <button className="guide-skip" onClick={onClose}>Skip</button>}
                    <span className="guide-spacer" />
                    {index > 0 && <button className="button" onClick={back}>Back</button>}
                    <button ref={nextRef} className="button primary" onClick={next}>{isLast ? 'Finish' : 'Next'}</button>
                </div>
            </div>
        </div>
    )
}
