import { useState } from 'react'
import { ActionBar } from './components/ActionBar'
import { Controls } from './components/Controls'
import { Grid } from './components/Grid'
import { createEmptyMap, moveGoal, moveStart, resizeMap, setWall, type Tool } from './grid/editMap'
import { sampleMap } from './grid/sampleMap'
import type { Position } from './grid/types'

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

    const rows = map.grid.length
    const cols = map.grid[0].length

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

    function handleSizeChange(newRows: number, newCols: number) {
        setMap(resizeMap(map, newRows, newCols))
    }

    function handleClear() {
        setMap(createEmptyMap(rows, cols))
    }

    function handleSampleMap() {
        setMap(sampleMap)
    }

    return (
        <div className="app">
            <h1>PathLab</h1>
            <Controls
                tool={tool}
                rows={rows}
                cols={cols}
                onToolChange={setTool}
                onSizeChange={handleSizeChange}
            />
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
            <ActionBar onClear={handleClear} onSampleMap={handleSampleMap} />
            <p className="hint">{hints[tool]}</p>
        </div>
    )
}


export default App
