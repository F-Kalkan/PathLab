import { useState } from 'react'
import { Controls } from './components/Controls'
import { Grid } from './components/Grid'
import { moveGoal, moveStart, setWall, type Tool } from './grid/editMap'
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

const hints: Record<Tool, string> = {
    wall: 'Click an empty cell to add a wall, or a wall to remove it. Drag to draw more.',
    start: 'Click a cell to move the start.',
    goal: 'Click a cell to move the goal.',
}

function App() {
    const [map, setMap] = useState(sampleMap)
    const [tool, setTool] = useState<Tool>('wall')
    const [isDrawing, setIsDrawing] = useState(false)
    const [wallValue, setWallValue] = useState(true)

    function applyTool(position: Position, newWallValue: boolean) {
        if (tool === 'wall') setMap(current => setWall(current, position, newWallValue))
        if (tool === 'start') setMap(current => moveStart(current, position))
        if (tool === 'goal') setMap(current => moveGoal(current, position))
    }

    function handleCellMouseDown(position: Position) {
        const newWallValue = !map.grid[position.row][position.col].isWall
        setIsDrawing(true)
        setWallValue(newWallValue)
        applyTool(position, newWallValue)
    }

    function handleCellMouseEnter(position: Position) {
        if (!isDrawing) return
        applyTool(position, wallValue)
    }

    return (
        <div className="app">
            <h1>PathLab</h1>
            <Controls tool={tool} onToolChange={setTool} />
            <div className="frame">
                <Grid
                    grid={map.grid}
                    start={map.start}
                    goal={map.goal}
                    onCellMouseDown={handleCellMouseDown}
                    onCellMouseEnter={handleCellMouseEnter}
                    onStopDrawing={() => setIsDrawing(false)}
                />
            </div>
            <p className="hint">{hints[tool]}</p>
        </div>
    )
}


export default App
