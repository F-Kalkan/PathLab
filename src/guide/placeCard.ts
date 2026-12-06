export type Box = { left: number; top: number; width: number; height: number }
export type Size = { width: number; height: number }
export type Point = { left: number; top: number }

// Space between the card and the part it points at, and between the card and the window edge
const gap = 16
const margin = 12

// Where the guide card goes for a target: below it if there is room, else above, else to the right,
// else to the left. When the target is too big for all four, like the grid on a small window,
// the card goes inside it, at its bottom. Without a target the card sits in the middle of the window.
export function placeCard(target: Box | null, card: Size, view: Size): Point {
    if (target === null) {
        return { left: (view.width - card.width) / 2, top: (view.height - card.height) / 2 }
    }

    const clampLeft = (left: number) => Math.max(margin, Math.min(left, view.width - card.width - margin))
    const clampTop = (top: number) => Math.max(margin, Math.min(top, view.height - card.height - margin))

    const right = target.left + target.width
    const bottom = target.top + target.height
    // Below or above, the card is centered on the target but never leaves the window
    const centered = clampLeft(target.left + target.width / 2 - card.width / 2)

    if (bottom + gap + card.height <= view.height - margin) return { left: centered, top: bottom + gap }
    if (target.top - gap - card.height >= margin) return { left: centered, top: target.top - gap - card.height }
    if (right + gap + card.width <= view.width - margin) return { left: right + gap, top: clampTop(target.top) }
    if (target.left - gap - card.width >= margin) return { left: target.left - gap - card.width, top: clampTop(target.top) }
    return { left: centered, top: clampTop(bottom - gap - card.height) }
}
