# Requirements

PathLab is for students who are learning graph search. You draw a map, pick an algorithm and watch it search the grid.

## Use cases

```mermaid
flowchart LR
    user((User))

    subgraph app [PathLab]
        walls([Draw and erase walls])
        moveEnds([Move the start and the goal])
        resize([Change the grid size])
        clear([Clear the map])
        sample([Load a sample map])
        choose([Choose an algorithm])
        run([Run the search])
        control([Pause, resume or reset])
        speed([Change the speed])
        animate([Watch the animation])
        results([Read the results])
        theme([Switch the theme])
        guide([Follow the guide])
    end

    user --- walls
    user --- moveEnds
    user --- resize
    user --- clear
    user --- sample
    user --- choose
    user --- run
    user --- control
    user --- speed
    user --- theme
    user --- guide
    run -. "«include»" .-> animate
    run -. "«include»" .-> results
```

Choose, run and control can also be done with the keyboard (see v1.1 below).

## What v1 does

- Grid sizes from 10×10 to 40×40, rows and columns chosen separately
- Walls drawn and erased by clicking or dragging, start and goal can be moved
- BFS, DFS, Dijkstra and A*, using my own queue, stack and min-heap
- The visited cells are animated one by one, then the path
- Run, Pause, Resume, Reset and a speed slider
- Results: visited cells, path length, path cost and status
- "No path found" when the goal cannot be reached
- Sample maps and a Clear button
- A public demo on GitHub Pages

## What v1.1 adds

- Simple menus for the algorithm, the rows and the columns that work with the mouse and the keyboard
- A light and a dark theme. On the first visit the page follows the system setting, after that it keeps the choice
- A guide with 10 steps that opens on the first visit. Each step lights up one part of the page and explains it. The book button opens it again
- Keyboard shortcuts: Space runs, pauses and resumes, R resets, and 1 to 4 pick the algorithm
- The settings and the results sit in a second column next to the map. On a narrow screen they go under it

Most of this is covered by the unit tests in `tests/` and the browser tests in `e2e/`. The speed slider and the layout I checked by hand.

## Rules for the search

- Moves go up, right, down or left, always tried in that order. No diagonal moves.
- Every move costs 1.
- A cell counts as visited when it is taken out of the frontier, and the search stops when the goal is taken out.
- BFS, Dijkstra and A* must find a shortest path. DFS just has to find a valid one.
- The same map with the same algorithm always gives the same result.

## Other requirements

- A 40×40 grid is searched in under 1 second. In practice it takes under 5 ms.
- The algorithms do not use React, so they can be tested without a browser.
- A wrong start or goal gives a clear error instead of a crash.
- Start and goal are shown with the letters S and G, not only with color.
- The menus, the buttons and the guide also work with the keyboard.
- The shortcut keys do nothing while the guide is open or a menu has the focus, and keys held with Ctrl, Alt or Cmd are left to the browser.
- The theme and whether the guide was seen are saved in the browser (localStorage). Nothing is sent to a server.

## Not yet

- Diagonal moves or cells with different costs
- Real maps or GPS
- Saving and loading maps

## Planned

- A step player, the cells waiting in the frontier and a pseudocode panel
- A random maze, sharing a map with a link, and undo
- Touch support for phones
- Two algorithms side by side
- Weighted cells, more algorithms and diagonal moves
