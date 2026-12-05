# PathLab

PathLab is a web application that demonstrates the behavior of graph search and shortest-path algorithms on an interactive grid-based map: **BFS, DFS, Dijkstra and A\***.

## Live Demo

[Open PathLab](https://f-kalkan.github.io/pathlab/)

> **Work In Progress.** The app already works in the browser: you can draw a map, run any of the four algorithms and watch the search step by step, with the results shown next to the grid. Documentation and the v1.0.0 release come next.

## Planned Features

- Draw walls and pick start and goal cells on a grid
- Watch the search step by step, then see the final path in its own color
- Run, pause, resume and reset, with an adjustable speed
- Compare algorithms by visited cells, path length and path cost
- A clear "No path found" message when the goal cannot be reached

## Progress

- [x] Grid model: cells, walls and bounds checking
- [x] Four-way neighbor search in a fixed order (up, right, down, left)
- [x] Queue and stack
- [x] Min-heap
- [x] BFS and DFS
- [x] Dijkstra and A\*
- [x] One entry point that checks the input and runs the chosen algorithm
- [x] Playback state: run, pause, resume and reset
- [x] Interactive grid editor
- [x] Controls, speed and results panel
- [x] Browser tests for drawing walls, running a search and the no path case
- [x] Live demo on GitHub Pages
- [ ] Documentation and screenshots
- [ ] v1.0.0 release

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

## Project Structure

```text
src/grid/        grid types, map parsing and editing, neighbor search and path rebuilding
src/structures/  queue, stack and min-heap
src/algorithms/  search algorithms and the function that runs them
src/playback/    playback state for run, pause, resume and reset
src/hooks/       the timer that moves the playback forward
src/components/  grid, controls and results panel
tests/           unit tests
e2e/             browser tests
```

## License

MIT
