
PBL — AI Subject Student Implementation
Intelligent Agent with State Space Search — PRD

A scoped implementation of an autonomous agent that perceives its environment, maintains state, and selects optimal actions using search and production system techniques.
Version 1.0
Scope Academic / PBL
Target Domain Maze / Grid Navigation
01 — Problem framing
Objective

Build an intelligent agent that operates in a 2D grid environment, perceives its surroundings, and navigates from a start state to a goal state using state space search. The agent must demonstrate key AI concepts: perception, knowledge representation, a production system (rule engine), and search algorithms (BFS, DFS, A*).

The environment is partially observable — the agent only sees cells within a defined radius — making perception and state management non-trivial.
02 — Core concepts mapped
Environment
N×N grid with obstacles, start cell, and goal cell. Cells can be free, blocked, or hazard. Agent spawns at start and must reach goal.
Perception
Agent reads a 3×3 or 5×5 sensor window around its position. Outputs a local state representation used by the production system.
Production system
A rule-based engine (IF-THEN rules) that matches current state against known conditions and fires appropriate actions. Rules are ordered by priority.
State space search
Agent builds a search tree from its current position. Implements BFS (optimal paths), DFS (memory-light), and A* (heuristic-guided) — user can switch between them.
03 — Functional requirements
FR-01 Generate a configurable N×N grid with randomised or manually defined obstacle placement, start, and goal positions. must
FR-02 Agent perceives its local environment via a sensor window and encodes it as a state object (position, neighbors, goal direction). must
FR-03 Implement a production system with at least 5 rules: obstacle-avoidance, goal-adjacent fire, hazard-avoidance, backtrack trigger, and default move. must
FR-04 Implement BFS, DFS, and A* search over the full grid state space. Agent selects path using chosen algorithm. must
FR-05 Visualise the grid, agent movement, explored nodes, and final path in a step-by-step simulation UI. must
FR-06 Display metrics after each run: path length, nodes explored, time taken, and algorithm used. should
FR-07 Allow user to toggle between algorithms and compare runs side-by-side on the same grid. should
FR-08 Export search tree as a JSON/CSV for report submission. Optional: save/load grid configs. could
04 — System components
Environment
GridWorld
Maintains the grid state, obstacle map, agent position, and goal. Exposes a step(action) API.
Perception
SensorModule
Takes agent position, returns a local state object: surroundings, goal vector, visited flags.
Rules
ProductionSystem
Priority-ordered rule list. Pattern-matches on perceived state, returns a candidate action. Conflict resolution: highest priority rule wins.
Search
SearchEngine
BFS, DFS, A* implementations operating on the GridWorld state graph. Returns path as a list of (row, col) tuples.
Agent
AgentController
Orchestrates perception → production system → search → action loop. Holds internal memory (visited set, path history).
UI
SimulationViewer
Web or tkinter-based grid visualiser. Renders agent, path, explored nodes, and metrics panel.
05 — Tech stack recommendation
Python backend
Core agent logic, search algorithms, production system. No heavy dependencies — stdlib + NumPy only.
Visualisation
Pygame or a simple React + Canvas frontend. Pygame is fastest for demos; React if you want a browser UI (fits your stack).
Heuristic for A*
Manhattan distance for grid. Euclidean optional. The heuristic must be admissible — document this in your report.
06 — Delivery milestones
W1
Grid environment + perception
GridWorld class, obstacle generation, SensorModule returning local state. Unit tests verifying sensor output.
W2
Production system + BFS/DFS
Rule engine with 5 rules, BFS and DFS search, agent moves along returned path. Console-print simulation.
W3
A* + visualisation
A* with Manhattan heuristic, step-by-step grid UI, colour-coded explored nodes vs final path.
W4
Comparison + report
Metrics dashboard, algorithm comparison table, written analysis of BFS vs DFS vs A* on same grids. Final demo.
07 — Out of scope

Multi-agent scenarios, reinforcement learning, dynamic obstacle movement, and natural language interfaces are explicitly out of scope for this submission. These can be listed as future work in the report.
08 — Success criteria
Functional
Agent successfully reaches goal on at least 5 different grid configurations using all three algorithms.
Conceptual
Report clearly maps each module to its AI concept (PEAS, production system, search strategy, admissibility of heuristic).
Comparative
Demonstrates trade-off between BFS (completeness), DFS (space), and A* (optimality) with real run data.
Demo-ready
Live visual simulation runnable on any machine with Python 3.10+ (or a hosted URL if React-based).
