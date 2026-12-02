import type { AlgorithmName } from '../grid/types'

export const algorithmNames: AlgorithmName[] = ['bfs', 'dfs', 'dijkstra', 'astar']

export const algorithmInfo: Record<AlgorithmName, { label: string; note: string }> = {
    bfs: {
        label: 'BFS',
        note: 'BFS finds the shortest path here, because every step costs the same.',
    },
    dfs: {
        label: 'DFS',
        note: 'DFS follows one branch as far as it can. The path it finds is not always the shortest.',
    },
    dijkstra: {
        label: 'Dijkstra',
        note: 'Dijkstra always expands the cheapest cell first, so it finds the cheapest path.',
    },
    astar: {
        label: 'A*',
        note: 'A* finds the cheapest path too, and uses the Manhattan distance to search toward the goal.',
    },
}
