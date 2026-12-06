export type GuideStep = {
    title: string
    text: string
    // The data-guide name of the part of the page the step points at. Without it, the card sits in the middle
    target?: string
}

export const guideSteps: GuideStep[] = [
    {
        title: 'Welcome to PathLab',
        text: 'PathLab shows how BFS, DFS, Dijkstra and A* search a grid for a path. This guide shows what each part of the page does. It takes about a minute.',
    },
    {
        target: 'algorithm',
        title: 'Pick an algorithm',
        text: 'Choose which algorithm searches the grid. Each one looks at the cells in a different order. The keys 1 to 4 pick them too.',
    },
    {
        target: 'tools',
        title: 'Choose what a click does',
        text: 'Wall draws and erases walls. Start and Goal move the S and G cells.',
    },
    {
        target: 'grid',
        title: 'Draw the map',
        text: 'Click an empty cell to add a wall, or a wall to remove it. Hold the mouse button down and drag to draw many walls at once.',
    },
    {
        target: 'size',
        title: 'Change the grid size',
        text: 'Rows and Columns go from 10 to 40. The walls that still fit stay where they are.',
    },
    {
        target: 'run',
        title: 'Run the search',
        text: 'Press Run or the Space key. The cells the algorithm visits light up in blue, one by one. When it reaches the goal, the path is drawn in yellow.',
    },
    {
        target: 'actions',
        title: 'Control the animation',
        text: 'Pause stops the animation and Resume goes on from the same place. Reset clears the colors. The slider sets the speed, and Clear empties the map. On the keyboard, Space pauses and resumes, and R resets.',
    },
    {
        target: 'results',
        title: 'Read the results',
        text: 'Visited cells is how many cells the search looked at, and Path length is the number of moves from S to G. The list at the bottom shows what each color means.',
    },
    {
        target: 'samples',
        title: 'Try a sample map',
        text: 'Each sample map shows a difference between the algorithms. The line under its name tells you what to try.',
    },
    {
        target: 'settings',
        title: 'Open this guide again',
        text: 'The book button brings this guide back at any time. The switch next to it changes between the light and the dark theme.',
    },
]
