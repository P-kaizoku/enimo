import random
from typing import List, Tuple

class GridWorld:
    def __init__(self, n: int = 10, obstacle_prob: float = 0.2):
        self.n = n
        self.grid = [[0 for _ in range(n)] for _ in range(n)]
        self.start = (0, 0)
        self.goal = (n - 1, n - 1)
        self.generate(obstacle_prob)

    def generate(self, obstacle_prob: float):
        for i in range(self.n):
            for j in range(self.n):
                if (i, j) == self.start or (i, j) == self.goal:
                    continue
                rand = random.random()
                if rand < obstacle_prob:
                    self.grid[i][j] = 1 # Obstacle
                elif rand < obstacle_prob + 0.05:
                    self.grid[i][j] = 2 # Hazard

    def is_valid(self, pos: Tuple[int, int]) -> bool:
        r, c = pos
        return 0 <= r < self.n and 0 <= c < self.n and self.grid[r][c] != 1

    def get_neighbors(self, pos: Tuple[int, int]) -> List[Tuple[int, int]]:
        r, c = pos
        neighbors = []
        for dr, dc in [(-1, 0), (0, 1), (1, 0), (0, -1)]: # Up, Right, Down, Left
            nr, nc = r + dr, c + dc
            if self.is_valid((nr, nc)):
                neighbors.append((nr, nc))
        return neighbors

    def to_dict(self):
        return {
            "n": self.n,
            "grid": self.grid,
            "start": self.start,
            "goal": self.goal
        }
