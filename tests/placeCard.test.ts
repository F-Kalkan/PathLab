import { expect, test } from 'vitest'
import { placeCard } from '../src/guide/placeCard'

const view = { width: 1000, height: 800 }
const card = { width: 300, height: 150 }

// Test 1
test('without a target the card is in the middle of the window', () => {
    expect(placeCard(null, card, view)).toEqual({ left: 350, top: 325 })
})

// Test 2
test('the card goes below the target when there is room, centered on it', () => {
    const target = { left: 400, top: 100, width: 200, height: 40 }
    expect(placeCard(target, card, view)).toEqual({ left: 350, top: 156 })
})

// Test 3
test('the card goes above the target when there is no room below', () => {
    const target = { left: 400, top: 700, width: 200, height: 40 }
    expect(placeCard(target, card, view)).toEqual({ left: 350, top: 534 })
})

// Test 4
test('a tall target gets the card on its right, lined up with its top', () => {
    const target = { left: 50, top: 100, width: 300, height: 650 }
    expect(placeCard(target, card, view)).toEqual({ left: 366, top: 100 })
})

// Test 5
test('a tall target near the right edge gets the card on its left', () => {
    const target = { left: 600, top: 100, width: 300, height: 650 }
    expect(placeCard(target, card, view)).toEqual({ left: 284, top: 100 })
})

// Test 6
test('a target that fills the window gets the card inside it, at its bottom', () => {
    const target = { left: 20, top: 20, width: 960, height: 760 }
    expect(placeCard(target, card, view)).toEqual({ left: 350, top: 614 })
})

// Test 7
test('the card never leaves the window, even for a target in a corner', () => {
    const target = { left: 0, top: 10, width: 40, height: 40 }
    expect(placeCard(target, card, view)).toEqual({ left: 12, top: 66 })
})
