from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from .grid import GridWorld
from .search import bfs, dfs, astar
import copy

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class GridRequest(BaseModel):
    n: int = 15
    obstacle_prob: float = 0.2

current_grid = None

@app.post("/api/grid")
def create_grid(req: GridRequest):
    global current_grid
    current_grid = GridWorld(n=req.n, obstacle_prob=req.obstacle_prob)
    return current_grid.to_dict()

@app.get("/api/grid")
def get_grid():
    global current_grid
    if current_grid is None:
        current_grid = GridWorld()
    return current_grid.to_dict()

class SearchRequest(BaseModel):
    algorithm: str

@app.post("/api/search")
def run_search(req: SearchRequest):
    global current_grid
    if current_grid is None:
        return {"error": "Grid not initialized"}
        
    start = current_grid.start
    goal = current_grid.goal
    
    if req.algorithm == "BFS":
        result = bfs(current_grid, start, goal)
    elif req.algorithm == "DFS":
        result = dfs(current_grid, start, goal)
    elif req.algorithm == "A*":
        result = astar(current_grid, start, goal)
    else:
        return {"error": "Unknown algorithm"}
        
    return result
