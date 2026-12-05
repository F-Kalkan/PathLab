# PathLab

PathLab is a web application that demonstrates the behavior of graph search and shortest-path algorithms on an interactive grid-based map: **BFS, DFS, Dijkstra and A\***.

## Live Demo

[Open PathLab](https://f-kalkan.github.io/PathLab/)

![A* finding the shortest path through the 30×40 Maze sample map](docs/screenshots/demo.gif)

## Features

- Draw and erase walls by clicking or dragging, and move the start and goal
- Grid sizes from 10×10 to 40×40
- Run, pause, resume and reset, with ten speed levels
- Live results: visited cells, path length, path cost and status
- Four sample maps, each showing a different behavior
- A clear "No path found" message when the goal cannot be reached

## Algorithms

All four algorithms follow the same rules, so their numbers can be compared: moves go in four directions in a fixed order (up, right, down, left), every step costs 1, a cell counts as visited when it is taken out of the frontier, and the search stops when the goal is taken out.

| Algorithm | Frontier | Shortest path | Time | Space |
|---|---|---|---|---|
| BFS | Queue | Yes, when every step costs the same | O(V + E) | O(V) |
| DFS | Stack | No | O(V + E) | O(V) |
| Dijkstra | Min-heap, ordered by distance from the start | Yes, for non-negative step costs | O((V + E) log V) | O(V) |
| A\* | Min-heap, ordered by distance plus the Manhattan distance to the goal | Yes, because the Manhattan distance never overestimates on a four-way grid | O((V + E) log V) | O(V) |

V is the number of open cells and E the number of moves between them. A cell has at most four neighbors, so E is at most 4V. On a grid with n cells this means BFS and DFS take O(n) time, Dijkstra and A\* take O(n log n), and all four use O(n) space.

- BFS spreads out in rings of equal distance from the start, so the first time it reaches the goal it has used the fewest steps.
- DFS follows one branch as far as it can before it backtracks. It often visits few cells, but its path can be long: 166 steps instead of 66 on the Maze map.
- Dijkstra always expands the cell with the smallest distance so far. With every step costing 1 it finds the same path length as BFS. The min-heap is what lets it handle different step costs.
- A\* adds the Manhattan distance to the goal to that order, so it looks toward the goal first. The estimate is never larger than the real distance, so the path is still the shortest while fewer cells are visited: 252 instead of 687 on the Maze map. On an empty grid from corner to corner every cell lies on some shortest path, so there A\* visits as many cells as BFS.

## Performance

Each algorithm computes its full result before the animation starts. On a 40×40 grid this takes under 5 ms for any of the four, both on an empty grid and with 25% random walls (AMD Ryzen 7 3800X, Node 26). The animation then plays the steps. At the highest speed, a search over a whole 40×40 grid plays in about 3 seconds.

## Tech Stack

TypeScript · React · Vite · Vitest · Playwright · GitHub Actions

## Getting Started

```bash
npm install
npm run dev      # start the dev server
npm test         # run the unit tests
npm run test:e2e # run the browser tests (first time: npx playwright install chromium)
npm run lint     # check the code style
```

## Tests

- 86 unit tests (Vitest) check the grid, the queue, stack and min-heap, the four algorithms, map editing, the sample maps and the playback state, all without a browser.
- 2 browser tests (Playwright) draw walls, run a search and read the results panel, including the "No path found" case.
- GitHub Actions runs all of them on every push, and only puts a new version of the site online when they pass.

## Documentation

- [Requirements](docs/requirements.md): what v1 does, the search rules and a use case diagram
- [Architecture](docs/architecture.md): how the code is built and why, with sequence, class, activity and state diagrams

## Project Structure

```text
src/grid/        grid types, map parsing and editing, sample maps, neighbor search and path rebuilding
src/structures/  queue, stack and min-heap
src/algorithms/  search algorithms and the function that runs them
src/playback/    playback state for run, pause, resume and reset
src/hooks/       the timer that moves the playback forward
src/components/  grid, controls, results panel and sample maps
tests/           unit tests
e2e/             browser tests
docs/            requirements, architecture and the demo GIF
```

## License

MIT
