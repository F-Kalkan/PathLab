import { useState } from 'react'
import { Grid } from './components/Grid'
import { toggleWall } from './grid/grid'
import { parseMap } from './grid/parseMap'
import type { Position } from './grid/types'

const sampleMap = parseMap(`
        S........#...#.##...
        ..#.............#...
        .....#...#......#...
        ...#....#...#.#...#.
        #..#....#...##...#..
        ...##...#..#...###..
        .#....#.....#.......
        ...#..............#.
        ..#...#.##.#...#..#.
        #....#.......###...G
    `)

function App() {
    const [grid, setGrid] = useState(sampleMap.grid)
    const start = sampleMap.start
    const goal = sampleMap.goal

    function handleCellClick(position: Position) {
        const isStart = position.row === start.row && position.col === start.col
        const isGoal = position.row === goal.row && position.col === goal.col
        if (isStart || isGoal) return

        setGrid(toggleWall(grid, position))
    }

    return (
        <div className="app">
            <h1>PathLab</h1>
            <p>Rows: {grid.length}, columns: {grid[0].length}</p>
            <div className="frame">
                <Grid grid={grid} start={start} goal={goal} onCellClick={handleCellClick} />
            </div>
        </div>
    )
}


export default App
