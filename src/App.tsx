import { useState } from 'react'
import { runPathfinding } from './algorithms/runPathfinding'
import { ActionBar } from './components/ActionBar'
import { Controls } from './components/Controls'
import { Grid } from './components/Grid'
import { Guide } from './components/Guide'
import { SampleMaps } from './components/SampleMaps'
import { Settings } from './components/Settings'
import { Stats } from './components/Stats'
import { toCellId } from './grid/cellId'
import { createEmptyMap, moveGoal, moveStart, resizeMap, setWall, type Tool } from './grid/editMap'
import { sampleMaps } from './grid/sampleMaps'
import type { AlgorithmName, GridMap, Position } from './grid/types'
import { useAnimationController } from './hooks/useAnimationController'
import { useGuide } from './hooks/useGuide'
import { useKeyboardShortcuts } from './hooks/useKeyboardShortcuts'
import { useTheme } from './hooks/useTheme'
import { shortcutFor } from './shortcuts/shortcutFor'

const hints: Record<Tool, string> = {
    wall: 'Click an empty cell to add a wall, or a wall to remove it. Drag to draw more.',
    start: 'Click a cell to move the start.',
    goal: 'Click a cell to move the goal.',
}

// Speed 1 to 10: milliseconds between two timer ticks and how many steps each tick moves
const speeds = [
    { delay: 200, steps: 1 },
    { delay: 120, steps: 1 },
    { delay: 80, steps: 1 },
    { delay: 50, steps: 1 },
    { delay: 30, steps: 1 },
    { delay: 20, steps: 1 },
    { delay: 20, steps: 2 },
    { delay: 20, steps: 4 },
    { delay: 20, steps: 8 },
    { delay: 20, steps: 16 },
]

function App() {
    const [map, setMap] = useState(sampleMaps[0].map)
    const [algorithm, setAlgorithm] = useState<AlgorithmName>('bfs')
    const [tool, setTool] = useState<Tool>('wall')
    const [isDrawing, setIsDrawing] = useState(false)
    const [wallValue, setWallValue] = useState(true)
    const [speed, setSpeed] = useState(8)
    const playback = useAnimationController(speeds[speed - 1].delay, speeds[speed - 1].steps)
    const { theme, toggleTheme } = useTheme()
    const guide = useGuide()

    const rows = map.grid.length
    const cols = map.grid[0].length

    const { result, step } = playback.state
    const visitedCount = result ? Math.min(step, result.visitedOrder.length) : 0
    const pathCount = result ? Math.max(0, step - result.visitedOrder.length) : 0
    const visited = new Set(result ? result.visitedOrder.slice(0, visitedCount).map(toCellId) : [])
    const path = new Set(result ? result.path.slice(0, pathCount).map(toCellId) : [])

    function changeMap(newMap: GridMap) {
        setMap(newMap)
        playback.cancel()
    }

    function applyTool(position: Position, newWallValue: boolean) {
        if (tool === 'wall') setMap(current => setWall(current, position, newWallValue))
        if (tool === 'start') setMap(current => moveStart(current, position))
        if (tool === 'goal') setMap(current => moveGoal(current, position))
        playback.cancel()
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
        playback.cancel()
    }

    function handleRun() {
        playback.run(runPathfinding(algorithm, map.grid, map.start, map.goal))
    }

    // A key does the same as the button it stands for. Returns false for a key that does nothing right now
    function handleShortcut(key: string): boolean {
        const shortcut = shortcutFor(key, playback.state.status, algorithm)
        if (shortcut === null) return false
        switch (shortcut.type) {
            case 'run': handleRun(); break
            case 'pause': playback.pause(); break
            case 'resume': playback.resume(); break
            case 'reset': playback.reset(); break
            case 'algorithm': handleAlgorithmChange(shortcut.algorithm); break
        }
        return true
    }

    // While the guide is open, the keys move through the guide instead
    useKeyboardShortcuts(!guide.isOpen, handleShortcut)

    return (
        <div className="app">
            <header className="header">
                <h1>PathLab</h1>
                <p className="tagline">Watch BFS, DFS, Dijkstra and A* search a grid, one step at a time.</p>
            </header>
            {/* Two columns: the map with its bars on the left, the settings and the results on the right */}
            <div className="main">
                <Controls
                    algorithm={algorithm}
                    tool={tool}
                    rows={rows}
                    cols={cols}
                    onAlgorithmChange={handleAlgorithmChange}
                    onToolChange={setTool}
                    onSizeChange={(newRows, newCols) => changeMap(resizeMap(map, newRows, newCols))}
                />
                <Settings theme={theme} onToggleTheme={toggleTheme} onOpenGuide={guide.openGuide} />
                <div className="board" data-guide="grid">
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
                <Stats algorithm={algorithm} playback={playback.state} />
                <ActionBar
                    status={playback.state.status}
                    speed={speed}
                    onRun={handleRun}
                    onPause={playback.pause}
                    onResume={playback.resume}
                    onReset={playback.reset}
                    onClear={() => changeMap(createEmptyMap(rows, cols))}
                    onSpeedChange={setSpeed}
                />
            </div>
            <p className="hint">{hints[tool]}</p>
            <SampleMaps current={map} onSelect={changeMap} />
            {guide.isOpen && <Guide onClose={guide.closeGuide} />}
        </div>
    )
}


export default App
