import { useState } from 'react'
import { runPathfinding } from './algorithms/runPathfinding'
import { ActionBar } from './components/ActionBar'
import { Controls } from './components/Controls'
import { Grid } from './components/Grid'
import { toCellId } from './grid/cellId'
import { createEmptyMap, moveGoal, moveStart, resizeMap, setWall, type Tool } from './grid/editMap'
import { sampleMap } from './grid/sampleMap'
import type { AlgorithmName, GridMap, Position, SearchResult } from './grid/types'

const hints: Record<Tool, string> = {
    wall: 'Click an empty cell to add a wall, or a wall to remove it. Drag to draw more.',
    start: 'Click a cell to move the start.',
    goal: 'Click a cell to move the goal.',
}

function App() {
    const [map, setMap] = useState(sampleMap)
    const [algorithm, setAlgorithm] = useState<AlgorithmName>('bfs')
    const [result, setResult] = useState<SearchResult | null>(null)
    const [tool, setTool] = useState<Tool>('wall')
    const [isDrawing, setIsDrawing] = useState(false)
    const [wallValue, setWallValue] = useState(true)

    const rows = map.grid.length
    const cols = map.grid[0].length
    const visited = new Set(result ? result.visitedOrder.map(toCellId) : [])
    const path = new Set(result ? result.path.map(toCellId) : [])

    function changeMap(newMap: GridMap) {
        setMap(newMap)
        setResult(null)
    }

    function applyTool(position: Position, newWallValue: boolean) {
        if (tool === 'wall') setMap(current => setWall(current, position, newWallValue))
        if (tool === 'start') setMap(current => moveStart(current, position))
        if (tool === 'goal') setMap(current => moveGoal(current, position))
        setResult(null)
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

    function handleAlgorithmChange(newAlgorithm: AlgorithmName) {
        setAlgorithm(newAlgorithm)
        setResult(null)
    }

    function handleRun() {
        setResult(runPathfinding(algorithm, map.grid, map.start, map.goal))
    }

    return (
        <div className="app">
            <h1>PathLab</h1>
            <Controls
                algorithm={algorithm}
                tool={tool}
                rows={rows}
                cols={cols}
                onAlgorithmChange={handleAlgorithmChange}
                onToolChange={setTool}
                onSizeChange={(newRows, newCols) => changeMap(resizeMap(map, newRows, newCols))}
            />
            <div className="frame">
                <Grid
                    grid={map.grid}
                    start={map.start}
                    goal={map.goal}
                    visited={visited}
                    path={path}
                    onCellMouseDown={handleCellMouseDown}
                    onCellMouseEnter={handleCellMouseEnter}
                    onStopDrawing={() => setIsDrawing(false)}
                />
            </div>
            <ActionBar
                onRun={handleRun}
                onClear={() => changeMap(createEmptyMap(rows, cols))}
                onSampleMap={() => changeMap(sampleMap)}
            />
            <p className="hint">{hints[tool]}</p>
        </div>
    )
}


export default App
