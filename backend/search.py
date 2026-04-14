from collections import deque
import heapq
from typing import List, Tuple, Dict, Any

def get_path(visited, start, goal):
    path = []
    if goal in visited:
        curr = goal
        while curr is not None:
            path.append(curr)
            curr = visited[curr]
        path.reverse()
    return path

def bfs(grid, start, goal) -> Dict[str, Any]:
    queue = deque([start])
    visited = {start: None}
    explored = []
    
    while queue:
        current = queue.popleft()
        explored.append(current)
        if current == goal:
            break
        for neighbor in grid.get_neighbors(current):
            if neighbor not in visited:
                visited[neighbor] = current
                queue.append(neighbor)
                
    path = get_path(visited, start, goal)
    return {"path": path, "explored": explored, "algorithm": "BFS"}

def dfs(grid, start, goal) -> Dict[str, Any]:
    stack = [start]
    visited = {start: None}
    explored = []
    
    while stack:
        current = stack.pop()
        explored.append(current)
        if current == goal:
            break
        # reverse to search in standard order
        for neighbor in reversed(grid.get_neighbors(current)):
            if neighbor not in visited:
                visited[neighbor] = current
                stack.append(neighbor)
                
    path = get_path(visited, start, goal)
    return {"path": path, "explored": explored, "algorithm": "DFS"}

def manhattan(p1, p2):
    return abs(p1[0] - p2[0]) + abs(p1[1] - p2[1])

def astar(grid, start, goal) -> Dict[str, Any]:
    queue = []
    heapq.heappush(queue, (0, start))
    visited = {start: None}
    cost_so_far = {start: 0}
    explored = []
    
    while queue:
        _, current = heapq.heappop(queue)
        explored.append(current)
        if current == goal:
            break
            
        for neighbor in grid.get_neighbors(current):
            # assume step cost = 1. Hazard cost = 5
            # but wait, can agent walk on hazard? PRD says hazard-avoidance rule.
            # let's assume hazard cell has higher cost
            r, c = neighbor
            cell_type = grid.grid[r][c]
            weight = 5 if cell_type == 2 else 1
            new_cost = cost_so_far[current] + weight
            
            if neighbor not in cost_so_far or new_cost < cost_so_far[neighbor]:
                cost_so_far[neighbor] = new_cost
                priority = new_cost + manhattan(neighbor, goal)
                heapq.heappush(queue, (priority, neighbor))
                visited[neighbor] = current
                
    path = get_path(visited, start, goal)
    return {"path": path, "explored": explored, "algorithm": "A*"}
