import { useState, useEffect, useRef } from 'react'

const API_BASE = 'http://localhost:8000/api'

function App() {
  const [grid, setGrid] = useState(null)
  const [algorithm, setAlgorithm] = useState('A*')
  const [status, setStatus] = useState('idle') // idle, searching, animating, done
  const [exploredNodes, setExploredNodes] = useState([])
  const [path, setPath] = useState([])
  const [agentPos, setAgentPos] = useState(null)
  const [metrics, setMetrics] = useState({ length: 0, explored: 0, time: 0 })
  const [obstacleProb, setObstacleProb] = useState(0.2)
  const [gridSize, setGridSize] = useState(15)

  useEffect(() => {
    generateGrid()
  }, [])

  const generateGrid = async () => {
    try {
      const res = await fetch(`${API_BASE}/grid`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ n: gridSize, obstacle_prob: obstacleProb })
      })
      const data = await res.json()
      setGrid(data)
      resetState()
    } catch (e) {
      console.error(e)
    }
  }

  const resetState = () => {
    setExploredNodes([])
    setPath([])
    setAgentPos(null)
    setStatus('idle')
    setMetrics({ length: 0, explored: 0, time: 0 })
  }

  const runSimulation = async () => {
    if (!grid) return
    resetState()
    setStatus('searching')

    const startObj = { start: performance.now() }
    try {
      const res = await fetch(`${API_BASE}/search`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ algorithm })
      })
      const data = await res.json()

      if (data.error) throw new Error(data.error)

      const timeMs = performance.now() - startObj.start

      setMetrics({
        time: timeMs.toFixed(2),
        explored: data.explored.length,
        length: data.path.length
      })

      animateSimulation(data.explored, data.path)

    } catch (e) {
      console.error(e)
      setStatus('done')
    }
  }

  const animateSimulation = async (explored, finalPath) => {
    setStatus('animating')

    // Animate explored
    const exploredSet = []
    // Speed based on total nodes to keep it zippy
    const delay = Math.max(5, 50 - Math.floor(explored.length / 10))

    for (let i = 0; i < explored.length; i++) {
      exploredSet.push(explored[i])
      setExploredNodes([...exploredSet])
      await new Promise(r => setTimeout(r, delay))
    }

    // Animate path
    const pathSet = []
    for (let i = 0; i < finalPath.length; i++) {
      pathSet.push(finalPath[i])
      setPath([...pathSet])
      setAgentPos(finalPath[i])
      await new Promise(r => setTimeout(r, 40))
    }

    setStatus('done')
  }

  return (
    <div className="app-container">
      <div className="sidebar">
        <div className="header">
          <h1>Emino</h1>
          <p>State Space Search</p>
        </div>

        <div className="control-group">
          <label>Algorithm Selection</label>
          <div className="btn-group">
            {['BFS', 'DFS', 'A*'].map(algo => (
              <button
                key={algo}
                className={algorithm === algo ? 'active' : ''}
                onClick={() => setAlgorithm(algo)}
                disabled={status === 'animating' || status === 'searching'}
              >
                {algo}
              </button>
            ))}
          </div>
        </div>

        <div className="control-group">
          <label>Grid Size: {gridSize}x{gridSize}</label>
          <input
            type="range"
            min="10" max="30"
            value={gridSize}
            onChange={e => setGridSize(parseInt(e.target.value))}
            disabled={status === 'animating' || status === 'searching'}
          />
        </div>

        <div className="control-group">
          <label>Obstacle Density: {Math.round(obstacleProb * 100)}%</label>
          <input
            type="range"
            min="0" max="0.5" step="0.05"
            value={obstacleProb}
            onChange={e => setObstacleProb(parseFloat(e.target.value))}
            disabled={status === 'animating' || status === 'searching'}
          />
        </div>

        <div className="action-row">
          <button className="secondary" onClick={generateGrid} disabled={status === 'animating' || status === 'searching'}>
            Generate Map
          </button>
          <button className="primary" onClick={runSimulation} disabled={status === 'animating' || status === 'searching' || !grid}>
            {status === 'idle' || status === 'done' ? 'Run Simulation' :
              status === 'searching' ? 'Searching...' : 'Simulating...'}
          </button>
        </div>

        <div className="metrics">
          <div className="metric-row">
            <span className="metric-label">Nodes Explored</span>
            <span className="metric-value">{metrics.explored}</span>
          </div>
          <div className="metric-row">
            <span className="metric-label">Path Length</span>
            <span className="metric-value">{metrics.length > 0 ? metrics.length : '-'}</span>
          </div>
          <div className="metric-row">
            <span className="metric-label">Compute Time</span>
            <span className="metric-value">{metrics.time} ms</span>
          </div>
          <div className="metric-row">
            <span className="metric-label">Status</span>
            <span className="metric-value" style={{
              color: status === 'done' && metrics.length > 0 ? 'var(--text-main)' :
                status === 'done' ? 'var(--text-muted)' : 'var(--text-main)',
              textTransform: 'capitalize'
            }}>{status}</span>
          </div>
        </div>
      </div>

      <div className="main-content">
        {grid && (
          <div className="grid-container" style={{ gridTemplateColumns: `repeat(${grid.n}, 1fr)` }}>
            {grid.grid.map((row, r) => (
              row.map((val, c) => {
                let cellClass = 'empty'
                if (val === 1) cellClass = 'obstacle'
                if (val === 2) cellClass = 'hazard'

                const isStart = grid.start[0] === r && grid.start[1] === c
                const isGoal = grid.goal[0] === r && grid.goal[1] === c

                const isExplored = exploredNodes.some(n => n[0] === r && n[1] === c)
                const isPath = path.some(n => n[0] === r && n[1] === c)
                const isAgent = agentPos && agentPos[0] === r && agentPos[1] === c

                if (isStart) cellClass = 'start'
                else if (isGoal) cellClass = 'goal'
                else if (isAgent) cellClass = 'agent'
                else if (isPath) cellClass = 'path'
                else if (isExplored) cellClass = 'explored'

                return (
                  <div
                    key={`${r}-${c}`}
                    className={`cell ${cellClass}`}
                  />
                )
              })
            ))}
          </div>
        )}

        <div className="legend">
          <div className="legend-item"><div className="legend-color" style={{ backgroundColor: 'var(--cell-start)', borderRadius: '50%' }}></div> Start</div>
          <div className="legend-item"><div className="legend-color" style={{ border: '1px dashed var(--text-muted)' }}></div> Goal</div>
          <div className="legend-item"><div className="legend-color" style={{ backgroundColor: 'var(--cell-obstacle)' }}></div> Obstacle</div>
          <div className="legend-item"><div className="legend-color" style={{ backgroundColor: 'var(--cell-hazard)' }}></div> Hazard</div>
          <div className="legend-item"><div className="legend-color" style={{ backgroundColor: 'var(--cell-explored)' }}></div> Explored</div>
          <div className="legend-item"><div className="legend-color" style={{ backgroundColor: 'var(--cell-path)' }}></div> Path</div>
        </div>
      </div>
    </div>
  )
}

export default App
