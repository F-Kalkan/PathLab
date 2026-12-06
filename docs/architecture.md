# Architecture

When you press Run, PathLab first runs the algorithm and gets the full result: every visited cell in order, and the path. Then a timer plays that result back step by step. The algorithms do not know anything about the animation.

## Layers

```text
App.tsx, components/   React UI
hooks/                 the timer, the theme, the guide and the keys (useAnimationController, useTheme, useGuide, useKeyboardShortcuts)
guide/, shortcuts/     the guide steps, where the guide card goes, what each key does (guideSteps, placeCard, shortcutFor)
playback/              playback state (playbackReducer)
algorithms/            BFS, DFS, Dijkstra, A* and runPathfinding
grid/, structures/     types, map helpers, queue, stack, min-heap
```

A folder only imports from the folders below it. Nothing below `hooks/` uses React, so the unit tests run in Node without a browser.

## One run

```mermaid
sequenceDiagram
    actor User
    participant App
    participant Run as runPathfinding
    participant Search as bfs, dfs, dijkstra or astar
    participant Hook as useAnimationController
    participant Reducer as playbackReducer

    User->>App: click Run
    App->>Run: runPathfinding(algorithm, grid, start, goal)
    Run->>Run: check the start and the goal
    Run->>Search: search(grid, start, goal)
    Search-->>Run: SearchResult
    Run-->>App: SearchResult
    App->>Hook: run(result)
    Hook->>Reducer: run event
    Reducer-->>Hook: running, step 0
    Hook->>Hook: start the timer
    loop every tick while running
        Hook->>Reducer: tick event (1 to 16 per tick)
        Reducer-->>Hook: step + 1
        Hook-->>App: new state
        App->>App: color the cells from the step
    end
    Reducer-->>Hook: finished
    Hook->>Hook: clear the timer
```

The colors are not stored anywhere. On every render `App` works them out from the result and the current step. The start and the goal keep their own colors and their letters S and G, even when the path goes through them, so a path through 29 cells colors 27 of them yellow.

## Types

```mermaid
classDiagram
    class Position {
        +row: number
        +col: number
    }
    class GridCell {
        +row: number
        +col: number
        +isWall: boolean
    }
    class GridMap
    class SearchResult {
        +found: boolean
        +pathLength: number
        +pathCost: number | null
    }
    class PlaybackState {
        +step: number
    }
    class PlaybackStatus {
        <<enumeration>>
        idle
        running
        paused
        finished
    }

    GridMap "1" *-- "100..1600" GridCell : grid
    GridMap "1" --> "2" Position : start and goal
    SearchResult "1" --> "0..*" Position : visitedOrder and path
    PlaybackState "1" --> "0..1" SearchResult : result
    PlaybackState "1" --> "1" PlaybackStatus : status
```

These types only hold data and have no methods. The functions that work on them are in `editMap.ts`, `grid.ts` and `playbackReducer.ts` (see design decision 2 below).

`pathLength` counts moves, so a path through 29 cells has length 28. When there is no path, `path` is empty and `pathCost` is `null`.

## Search

All four algorithms run the same loop. Only the frontier is different.

```mermaid
flowchart TD
    begin(( )) --> put["Put the start cell in the frontier"]
    put --> empty{"Is the frontier empty?"}
    empty -- yes --> none["found = false<br/>path = []"]
    empty -- no --> take["Take the next cell out of the frontier"]
    take --> seen{"Already visited?"}
    seen -- yes --> empty
    seen -- no --> visit["Add it to visitedOrder"]
    visit --> isGoal{"Is it the goal?"}
    isGoal -- yes --> rebuild["found = true<br/>rebuild the path from cameFrom"]
    isGoal -- no --> expand["For each open neighbor, in the order up, right, down, left:<br/>add it to the frontier and remember where it came from"]
    expand --> empty
    none --> finish((( )))
    rebuild --> finish

    style begin fill:#333,stroke:#333
```

- BFS uses a queue. It marks a cell as seen when it adds it, so a cell is never added twice.
- DFS uses a stack. It pushes the neighbors in reverse, so up comes out first.
- Dijkstra uses a min-heap ordered by the cost from the start.
- A* uses a min-heap ordered by the cost from the start plus the Manhattan distance to the goal.
- Dijkstra and A* only add a neighbor again when they found a cheaper way to it.

## Data structures

```mermaid
classDiagram
    class Queue~T~ {
        -items: T[]
        -head: number
        +enqueue(item: T) void
        +dequeue() T | undefined
        +isEmpty() boolean
    }
    class Stack~T~ {
        -items: T[]
        +push(item: T) void
        +pop() T | undefined
        +isEmpty() boolean
    }
    class MinHeap~T~ {
        -nextOrder: number
        +push(value: T, priority: number) void
        +pop() T | undefined
        +isEmpty() boolean
    }
    class HeapItem~T~ {
        +value: T
        +priority: number
        +order: number
    }
    class bfs {
        <<function>>
    }
    class dfs {
        <<function>>
    }
    class dijkstra {
        <<function>>
    }
    class astar {
        <<function>>
    }

    MinHeap "1" *-- "0..*" HeapItem : items
    bfs ..> Queue : uses
    dfs ..> Stack : uses
    dijkstra ..> MinHeap : uses
    astar ..> MinHeap : uses
```

The algorithms are plain functions, not classes, so they are marked «function».

## Complexity

V is the number of open cells and E the number of moves between them. A cell has at most four neighbors, so E is at most 4V.

| Algorithm | Time | Space |
|---|---|---|
| BFS | O(V + E) | O(V) |
| DFS | O(V + E) | O(V) |
| Dijkstra | O((V + E) log V) | O(V) |
| A* | O((V + E) log V) | O(V) |

So on a grid with n cells, BFS and DFS are O(n) and Dijkstra and A* are O(n log n).

## Playback

```mermaid
stateDiagram-v2
    direction LR
    [*] --> idle
    idle --> running : run
    state "Has a result" as active {
        running --> paused : pause
        paused --> running : resume
        running --> finished : tick on the last step
    }
    active --> idle : reset, mapChanged
```

- `run` works in any state and starts again from step 0.
- Every `tick` adds 1 to the step. Other events that do not fit the state, like `pause` while paused, are ignored.
- The slider has ten speeds. From level 7 on, each tick moves more than one step, up to 16.
- The timer only runs while the status is `running`, and the reducer ignores ticks in every other state. So a late tick from an old run can never paint over a new map.

## Keyboard shortcuts

`shortcutFor(key, status, algorithm)` decides what a key does and returns `run`, `pause`, `resume`, `reset`, `algorithm` or `null`. It is a plain function, so every case has a unit test. Space depends on the playback status:

| Status | Space |
|---|---|
| idle | run |
| running | pause |
| paused | resume |
| finished | run again |

R gives `null` while idle, like the disabled Reset button. 1 to 4 follow the order of the algorithm menu, and the key of the algorithm that is already picked gives `null`.

`useKeyboardShortcuts` listens on the whole page and passes the key to `App`, which calls the same functions as the buttons. It skips keys held with Ctrl, Alt or Cmd, keys that repeat while held down, and keys sent to a menu. Space on a focused button presses that button, so the hook leaves it alone there. The buttons under the map are the exception: after a click on Run the focus stays on Run, and Space should pause instead of starting the search again. While the guide is open the hook is turned off, because the guide uses the keys itself.

## Guide

Each step in `guideSteps.ts` has a title, a text and the name of the part it points at. That part of the page carries the same name in a `data-guide` attribute, so the components do not know anything about the guide, and the steps can change without touching them.

For each step the guide finds the part, darkens the rest of the page with a large shadow around it, and places the card with `placeCard`:

```mermaid
flowchart TD
    begin(( )) --> target{"Does the step point at a part?"}
    target -- no --> middle["Middle of the window"]
    target -- yes --> below{"Room below the part?"}
    below -- yes --> putBelow["Below the part, centered on it"]
    below -- no --> above{"Room above it?"}
    above -- yes --> putAbove["Above the part"]
    above -- no --> right{"Room on the right?"}
    right -- yes --> putRight["On the right, lined up with its top"]
    right -- no --> left{"Room on the left?"}
    left -- yes --> putLeft["On the left, lined up with its top"]
    left -- no --> inside["Inside the part, at its bottom"]
    middle --> finish((( )))
    putBelow --> finish
    putAbove --> finish
    putRight --> finish
    putLeft --> finish
    inside --> finish

    style begin fill:#333,stroke:#333
```

Every position is kept at least 12 px from the edges of the window. The card is measured before the browser draws it, so it never shows up in the wrong place first. Closing the guide saves `pathlab-guide-seen` in localStorage, and after that it only opens with the book button.

## Theme

All colors are CSS variables. `:root` holds the dark ones and `:root[data-theme='light']` replaces them, so switching the theme only changes one attribute on `<html>`. `useTheme` flips that attribute and saves the choice as `pathlab-theme` in localStorage.

## Design decisions

1. Run first, animate later. The algorithms stay simple functions that return a result. Pause, Resume and Reset only change a step number, so there is never a half-finished search to keep track of.
2. Plain data and separate functions. The map types have no methods. A function like `setWall` takes a map and returns a new one instead of changing the old one. React notices a change when it gets a new object, and functions like this are easy to test: give them a map, check the map they return.
3. Stop when the goal leaves the frontier, not when it is first seen. In Dijkstra and A* the cost of a cell is only final when it comes out of the heap, so stopping earlier could return a longer path. BFS and DFS use the same rule, so the visited counts of all four can be compared.
4. Ties in the heap go by insertion order. Without this, two cells with the same priority could come out in either order, and the same map could give a different visit order. With a fixed order the tests can check exact results.
5. Push again instead of updating the heap. When a cheaper way to a cell is found, the cell is pushed again and the old entry is skipped when it comes out. Updating an item inside the heap would mean also tracking where every cell sits in the array. The heap gets a bit bigger, but the code stays much simpler.
6. A head index in the queue instead of `shift()`. `shift()` moves every item one place to the left, which is O(n) on every call. Moving the head index is O(1).
7. Any edit resets the playback. A result belongs to one map. If the old animation kept going after an edit, it would paint the old search on top of the new map.
8. `runPathfinding` throws on bad input. The UI never puts the start or goal on a wall or outside the grid, so if it happens it is a bug, and a clear error is easier to find than a wrong animation.
9. The theme is picked before React starts. A small script in `index.html` reads the saved choice, or the system setting if there is none, and sets `data-theme` right away. If `useTheme` did this after the first render, a light theme user would see the page flash dark on every load.
10. My own menu instead of `<select>`. The list of a `<select>` is drawn by the browser and cannot be styled to match the page. The new menu follows the WAI-ARIA combobox pattern (`combobox`, `listbox` and `option` roles), so it still works with the keyboard and screen readers. Only a real mouse move changes the highlighted option. With `mouseenter`, a list opened with the keyboard under a mouse that is not moving jumped to the option under the mouse.
11. Key rules in a plain function. `shortcutFor` has no React and no DOM, so all its cases are checked in unit tests. The hook only connects it to the page.

## Tests and deploy

- 100 unit tests (Vitest) in `tests/` and 6 browser tests (Playwright) in `e2e/`.
- The browser tests start as a visitor who has already seen the guide, so it does not cover the page. Only the guide test starts with nothing saved.
- GitHub Actions runs lint, the tests and the build on every push. The site is only deployed to GitHub Pages from `main`, and only when everything passes.
- Every deploy attempt uploads the site under its own name, so a failed deploy can be run again without finding the files of the attempt before.
