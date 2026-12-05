# Architecture

When you press Run, PathLab first runs the algorithm and gets the full result: every visited cell in order, and the path. Then a timer plays that result back step by step. The algorithms do not know anything about the animation.

## Layers

```text
App.tsx, components/   React UI
hooks/                 the timer (useAnimationController)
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

The colors are not stored anywhere. On every render `App` works them out from the result and the current step.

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

## Design decisions

1. Run first, animate later. The algorithms stay simple functions that return a result. Pause, Resume and Reset only change a step number, so there is never a half-finished search to keep track of.
2. Plain data and separate functions. The map types have no methods. A function like `setWall` takes a map and returns a new one instead of changing the old one. React notices a change when it gets a new object, and functions like this are easy to test: give them a map, check the map they return.
3. Stop when the goal leaves the frontier, not when it is first seen. In Dijkstra and A* the cost of a cell is only final when it comes out of the heap, so stopping earlier could return a longer path. BFS and DFS use the same rule, so the visited counts of all four can be compared.
4. Ties in the heap go by insertion order. Without this, two cells with the same priority could come out in either order, and the same map could give a different visit order. With a fixed order the tests can check exact results.
5. Push again instead of updating the heap. When a cheaper way to a cell is found, the cell is pushed again and the old entry is skipped when it comes out. Updating an item inside the heap would mean also tracking where every cell sits in the array. The heap gets a bit bigger, but the code stays much simpler.
6. A head index in the queue instead of `shift()`. `shift()` moves every item one place to the left, which is O(n) on every call. Moving the head index is O(1).
7. Any edit resets the playback. A result belongs to one map. If the old animation kept going after an edit, it would paint the old search on top of the new map.
8. `runPathfinding` throws on bad input. The UI never puts the start or goal on a wall or outside the grid, so if it happens it is a bug, and a clear error is easier to find than a wrong animation.

## Tests and deploy

- 86 unit tests (Vitest) in `tests/` and 2 browser tests (Playwright) in `e2e/`.
- GitHub Actions runs lint, the tests and the build on every push. The site is only deployed to GitHub Pages from `main`, and only when everything passes.
