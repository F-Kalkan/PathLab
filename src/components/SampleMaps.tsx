import { toCellId } from '../grid/cellId'
import { isSamePosition } from '../grid/grid'
import { sampleMaps } from '../grid/sampleMaps'
import type { GridCell, GridMap } from '../grid/types'

type SampleMapsProps = {
    current: GridMap
    onSelect: (map: GridMap) => void
}

// A small picture of the map, at most 220 x 120 pixels with a 1 pixel gap between cells
function Preview({ map }: { map: GridMap }) {
    const rows = map.grid.length
    const cols = map.grid[0].length
    const size = Math.min(Math.floor((220 - (cols - 1)) / cols), Math.floor((120 - (rows - 1)) / rows))

    function kind(cell: GridCell): string {
        if (isSamePosition(cell, map.start)) return 'start'
        if (isSamePosition(cell, map.goal)) return 'goal'
        return cell.isWall ? 'wall' : 'empty'
    }

    return (
        <div className="preview" style={{ gridTemplateColumns: `repeat(${cols}, ${size}px)`, gridAutoRows: `${size}px` }}>
            {map.grid.map(row => row.map(cell => <span key={toCellId(cell)} className={kind(cell)} />))}
        </div>
    )
}

export function SampleMaps({ current, onSelect }: SampleMapsProps) {
    return (
        <section className="samples">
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
