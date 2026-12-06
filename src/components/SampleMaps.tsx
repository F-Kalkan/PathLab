import { toCellId } from '../grid/cellId'
import { isSamePosition } from '../grid/grid'
import { sampleMaps } from '../grid/sampleMaps'
import type { GridCell, GridMap } from '../grid/types'

type SampleMapsProps = {
    current: GridMap
    onSelect: (map: GridMap) => void
}

// The largest cell size that keeps the picture within 190 x 120 pixels
function fitCell(rows: number, cols: number, gap: number): number {
    return Math.min(Math.floor((190 - gap * (cols - 1)) / cols), Math.floor((120 - gap * (rows - 1)) / rows))
}

// A small picture of the map. Big maps drop the gap between cells so the cells do not get too small
function Preview({ map }: { map: GridMap }) {
    const rows = map.grid.length
    const cols = map.grid[0].length
    const gap = fitCell(rows, cols, 1) >= 5 ? 1 : 0
    const size = fitCell(rows, cols, gap)

    function kind(cell: GridCell): string {
        if (isSamePosition(cell, map.start)) return 'start'
        if (isSamePosition(cell, map.goal)) return 'goal'
        return cell.isWall ? 'wall' : 'empty'
    }

    return (
        <div className="preview" style={{ gridTemplateColumns: `repeat(${cols}, ${size}px)`, gridAutoRows: `${size}px`, gap: `${gap}px` }}>
            {map.grid.map(row => row.map(cell => <span key={toCellId(cell)} className={kind(cell)} />))}
        </div>
    )
}

export function SampleMaps({ current, onSelect }: SampleMapsProps) {
    return (
        <section className="samples" data-guide="samples">
            <h2 className="samples-title">Sample maps</h2>
            <div className="sample-list">
                {sampleMaps.map(sample => (
                    <button
                        key={sample.name}
                        className={sample.map === current ? 'sample active' : 'sample'}
                        onClick={() => onSelect(sample.map)}
                    >
                        <div className="preview-box">
                            <Preview map={sample.map} />
                        </div>
                        <span className="sample-name">{sample.name}</span>
                        <span className="sample-hint">{sample.hint}</span>
                    </button>
                ))}
            </div>
        </section>
    )
}
