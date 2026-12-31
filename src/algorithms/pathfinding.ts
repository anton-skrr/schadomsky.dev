export type AlgoKind =
  | 'astar'
  | 'wastar'
  | 'dijkstra'
  | 'bfs'
  | 'dfs'
  | 'greedy'
  | 'bibfs';

export interface Point {
  r: number;
  c: number;
}

export interface PathfindingResult {
  visitedOrder: string[];
  path: string[];
  found: boolean;
  cost: number;
  elapsedMs: number;
}

export interface BenchmarkRow {
  algo: AlgoKind;
  visited: number;
  steps: number;
  cost: number;
  found: boolean;
  elapsedMs: number;
}

export const ROWS = 11;
export const COLS = 21;
export const WEIGHT_COST = 5;
export const DEFAULT_START: Point = { r: 5, c: 2 };
export const DEFAULT_GOAL: Point = { r: 5, c: 18 };

export const ALGO_ORDER: AlgoKind[] = [
  'astar',
  'wastar',
  'dijkstra',
  'bfs',
  'dfs',
  'greedy',
  'bibfs',
];

export const ALGO_META: Record<AlgoKind, { label: string; description: string }> = {
  astar: {
    label: 'A*',
    description: 'f(n) = g(n) + h(n) · garantiert optimal & zielgerichtet (auch bei Gewichtungen)',
  },
  wastar: {
    label: 'W-A*',
    description: 'Weighted A* mit f(n) = g(n) + 1.8·h(n) · schneller, leicht suboptimal möglich',
  },
  dijkstra: {
    label: 'Dijkstra',
    description: 'f(n) = g(n) · gleichmäßige Expansion, garantiert optimal auf gewichteten Gittern',
  },
  bfs: {
    label: 'BFS',
    description: 'Breitensuche (FIFO) · kürzeste Schrittanzahl, ignoriert jedoch Sumpf-Gewichte',
  },
  dfs: {
    label: 'DFS',
    description: 'Tiefensuche (LIFO) · erkundet tief in einen Ast, nicht optimal',
  },
  greedy: {
    label: 'Greedy',
    description: 'Best-First f(n) = h(n) · sehr schnell, aber nicht optimal',
  },
  bibfs: {
    label: 'Bi-BFS',
    description: 'Bidirektionale Breitensuche (Start ↔ Ziel) · ungewichtet optimal',
  },
};

export function keyOf(p: Point): string {
  return `${p.r},${p.c}`;
}

export function parseKey(key: string): Point {
  const [r, c] = key.split(',').map(Number);
  return { r, c };
}

function isSame(a: Point, b: Point): boolean {
  return a.r === b.r && a.c === b.c;
}

function isEndpoint(r: number, c: number, start: Point, goal: Point): boolean {
  return (r === start.r && c === start.c) || (r === goal.r && c === goal.c);
}

export function createInitialWalls(
  start: Point = DEFAULT_START,
  goal: Point = DEFAULT_GOAL
): Set<string> {
  const walls = new Set<string>();
  const coords: [number, number][] = [
    [1, 6], [2, 6], [3, 6], [4, 6], [5, 6], [6, 6], [7, 6],
    [3, 10], [4, 10], [5, 10], [6, 10], [7, 10], [8, 10], [9, 10],
    [1, 14], [2, 14], [3, 14], [4, 14], [5, 14], [6, 14], [7, 14],
    [8, 4], [9, 4],
    [2, 12], [2, 13],
    [8, 16], [7, 16], [6, 16],
  ];
  for (const [r, c] of coords) {
    if (!isEndpoint(r, c, start, goal)) walls.add(`${r},${c}`);
  }
  return walls;
}

export function createInitialWeights(
  start: Point = DEFAULT_START,
  goal: Point = DEFAULT_GOAL
): Set<string> {
  const weights = new Set<string>();
  const coords: [number, number][] = [
    [8, 6], [9, 6], [9, 7],
    [1, 10], [2, 10], [2, 9],
    [8, 14], [9, 14],
  ];
  for (const [r, c] of coords) {
    if (!isEndpoint(r, c, start, goal)) weights.add(`${r},${c}`);
  }
  return weights;
}

export function createRandomWalls(
  start: Point = DEFAULT_START,
  goal: Point = DEFAULT_GOAL
): Set<string> {
  const walls = new Set<string>();
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      if (isEndpoint(r, c, start, goal)) continue;
      if (Math.abs(c - start.c) <= 1 && Math.abs(r - start.r) <= 1) continue;
      if (Math.abs(c - goal.c) <= 1 && Math.abs(r - goal.r) <= 1) continue;
      if (Math.random() < 0.27) {
        walls.add(`${r},${c}`);
      }
    }
  }
  return walls;
}

function carveEndpointToOdd(p: Point, walls: Set<string>) {
  walls.delete(keyOf(p));
  const targetR = p.r % 2 === 1 ? p.r : Math.min(ROWS - 2, Math.max(1, p.r + (p.r === 0 ? 1 : -1)));
  const targetC = p.c % 2 === 1 ? p.c : Math.min(COLS - 2, Math.max(1, p.c + (p.c === 0 ? 1 : -1)));
  let r = p.r;
  let c = p.c;
  while (r !== targetR) {
    r += Math.sign(targetR - r);
    walls.delete(`${r},${c}`);
  }
  while (c !== targetC) {
    c += Math.sign(targetC - c);
    walls.delete(`${r},${c}`);
  }
}

export function createRecursiveMaze(
  start: Point = DEFAULT_START,
  goal: Point = DEFAULT_GOAL
): Set<string> {
  const walls = new Set<string>();
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      walls.add(`${r},${c}`);
    }
  }

  const visited = new Set<string>();
  const origin: Point = { r: 1, c: 1 };
  const stack: Point[] = [origin];
  visited.add(keyOf(origin));
  walls.delete(keyOf(origin));

  const jumps: Point[] = [
    { r: -2, c: 0 },
    { r: 2, c: 0 },
    { r: 0, c: -2 },
    { r: 0, c: 2 },
  ];

  while (stack.length > 0) {
    const cur = stack[stack.length - 1];
    const candidates: Point[] = [];
    for (const d of jumps) {
      const nr = cur.r + d.r;
      const nc = cur.c + d.c;
      if (nr >= 1 && nr < ROWS - 1 && nc >= 1 && nc < COLS - 1 && !visited.has(`${nr},${nc}`)) {
        candidates.push({ r: nr, c: nc });
      }
    }

    if (candidates.length === 0) {
      stack.pop();
      continue;
    }

    const next = candidates[Math.floor(Math.random() * candidates.length)];
    const midR = (cur.r + next.r) / 2;
    const midC = (cur.c + next.c) / 2;
    walls.delete(`${midR},${midC}`);
    walls.delete(keyOf(next));
    visited.add(keyOf(next));
    stack.push(next);
  }

  // Braid ~12% of interior walls so weighted/heuristic comparisons show alternate routes
  for (let r = 1; r < ROWS - 1; r++) {
    for (let c = 1; c < COLS - 1; c++) {
      const k = `${r},${c}`;
      if (!walls.has(k)) continue;
      const openHoriz = !walls.has(`${r},${c - 1}`) && !walls.has(`${r},${c + 1}`);
      const openVert = !walls.has(`${r - 1},${c}`) && !walls.has(`${r + 1},${c}`);
      if ((openHoriz || openVert) && Math.random() < 0.12) {
        walls.delete(k);
      }
    }
  }

  carveEndpointToOdd(start, walls);
  carveEndpointToOdd(goal, walls);
  walls.delete(keyOf(start));
  walls.delete(keyOf(goal));
  return walls;
}

function getNeighbors(
  p: Point,
  walls: Set<string>,
  allowDiagonal: boolean
): { p: Point; stepFactor: number }[] {
  const dirs: Point[] = [
    { r: -1, c: 0 },
    { r: 0, c: 1 },
    { r: 1, c: 0 },
    { r: 0, c: -1 },
  ];
  const out: { p: Point; stepFactor: number }[] = [];
  for (const d of dirs) {
    const nr = p.r + d.r;
    const nc = p.c + d.c;
    if (nr >= 0 && nr < ROWS && nc >= 0 && nc < COLS && !walls.has(`${nr},${nc}`)) {
      out.push({ p: { r: nr, c: nc }, stepFactor: 1 });
    }
  }

  if (allowDiagonal) {
    const diag: Point[] = [
      { r: -1, c: -1 },
      { r: -1, c: 1 },
      { r: 1, c: -1 },
      { r: 1, c: 1 },
    ];
    for (const d of diag) {
      const nr = p.r + d.r;
      const nc = p.c + d.c;
      if (nr < 0 || nr >= ROWS || nc < 0 || nc >= COLS) continue;
      if (walls.has(`${nr},${nc}`)) continue;
      // Prevent corner-cutting through adjacent orthogonal walls
      if (walls.has(`${p.r + d.r},${p.c}`) || walls.has(`${p.r},${p.c + d.c}`)) continue;
      out.push({ p: { r: nr, c: nc }, stepFactor: Math.SQRT2 });
    }
  }

  return out;
}

function computePathCost(
  path: string[],
  start: Point,
  goal: Point,
  weights: Set<string>
): number {
  const sequence = [start, ...path.map(parseKey), goal];
  let total = 0;
  for (let i = 1; i < sequence.length; i++) {
    const prev = sequence[i - 1];
    const cur = sequence[i];
    const diag = prev.r !== cur.r && prev.c !== cur.c;
    const cellCost = weights.has(keyOf(cur)) ? WEIGHT_COST : 1;
    total += (diag ? Math.SQRT2 : 1) * cellCost;
  }
  return Math.round(total * 10) / 10;
}

function computeHeuristic(a: Point, b: Point, allowDiagonal: boolean): number {
  const dr = Math.abs(a.r - b.r);
  const dc = Math.abs(a.c - b.c);
  if (!allowDiagonal) return dr + dc;
  return dr + dc + (Math.SQRT2 - 2) * Math.min(dr, dc);
}

export function runPathfinding(
  algo: AlgoKind,
  walls: Set<string>,
  weights: Set<string>,
  start: Point = DEFAULT_START,
  goal: Point = DEFAULT_GOAL,
  allowDiagonal = false
): PathfindingResult {
  const t0 = performance.now();
  const startKey = keyOf(start);
  const goalKey = keyOf(goal);
  const visitedOrder: string[] = [];

  if (isSame(start, goal)) {
    return { visitedOrder: [], path: [], found: true, cost: 0, elapsedMs: 0 };
  }

  if (algo === 'bibfs') {
    const openStart: string[] = [startKey];
    const openGoal: string[] = [goalKey];
    const visStart = new Set<string>([startKey]);
    const visGoal = new Set<string>([goalKey]);
    const parentStart = new Map<string, string>();
    const parentGoal = new Map<string, string>();

    let meetKey: string | null = null;
    let expandFromStart = true;

    while (openStart.length > 0 && openGoal.length > 0 && !meetKey) {
      const queue = expandFromStart ? openStart : openGoal;
      const ownVis = expandFromStart ? visStart : visGoal;
      const otherVis = expandFromStart ? visGoal : visStart;
      const ownParent = expandFromStart ? parentStart : parentGoal;

      const curKey = queue.shift()!;
      const cur = parseKey(curKey);

      for (const { p: n } of getNeighbors(cur, walls, allowDiagonal)) {
        const nKey = keyOf(n);
        if (ownVis.has(nKey)) continue;

        ownParent.set(nKey, curKey);
        if (otherVis.has(nKey)) {
          meetKey = nKey;
          break;
        }
        ownVis.add(nKey);
        queue.push(nKey);
        if (nKey !== startKey && nKey !== goalKey) {
          visitedOrder.push(nKey);
        }
      }

      expandFromStart = !expandFromStart;
    }

    const path: string[] = [];
    if (meetKey) {
      const left: string[] = [];
      let cur: string | undefined = meetKey;
      while (cur && cur !== startKey) {
        left.push(cur);
        cur = parentStart.get(cur);
      }
      left.reverse();

      const right: string[] = [];
      cur = parentGoal.get(meetKey);
      while (cur && cur !== goalKey) {
        right.push(cur);
        cur = parentGoal.get(cur);
      }

      for (const k of [...left, ...right]) {
        if (k !== startKey && k !== goalKey) path.push(k);
      }
    }

    const found = meetKey !== null;
    return {
      visitedOrder,
      path,
      found,
      cost: found ? computePathCost(path, start, goal, weights) : 0,
      elapsedMs: Math.round((performance.now() - t0) * 100) / 100,
    };
  }

  if (algo === 'dfs') {
    const stack: string[] = [startKey];
    const discovered = new Set<string>([startKey]);
    const cameFrom = new Map<string, string>();
    let found = false;

    while (stack.length > 0) {
      const curKey = stack.pop()!;
      if (curKey !== startKey && curKey !== goalKey) {
        visitedOrder.push(curKey);
      }
      if (curKey === goalKey) {
        found = true;
        break;
      }
      const cur = parseKey(curKey);
      const neighbors = getNeighbors(cur, walls, allowDiagonal).reverse();
      for (const { p: n } of neighbors) {
        const nKey = keyOf(n);
        if (discovered.has(nKey)) continue;
        discovered.add(nKey);
        cameFrom.set(nKey, curKey);
        stack.push(nKey);
      }
    }

    const path: string[] = [];
    if (found) {
      let cur: string | undefined = goalKey;
      while (cur && cur !== startKey) {
        if (cur !== goalKey) path.push(cur);
        cur = cameFrom.get(cur);
      }
      path.reverse();
    }

    return {
      visitedOrder,
      path,
      found,
      cost: found ? computePathCost(path, start, goal, weights) : 0,
      elapsedMs: Math.round((performance.now() - t0) * 100) / 100,
    };
  }

  if (algo === 'bfs') {
    const queue: string[] = [startKey];
    const discovered = new Set<string>([startKey]);
    const cameFrom = new Map<string, string>();
    let found = false;

    while (queue.length > 0) {
      const curKey = queue.shift()!;
      if (curKey !== startKey && curKey !== goalKey) {
        visitedOrder.push(curKey);
      }
      if (curKey === goalKey) {
        found = true;
        break;
      }
      const cur = parseKey(curKey);
      for (const { p: n } of getNeighbors(cur, walls, allowDiagonal)) {
        const nKey = keyOf(n);
        if (discovered.has(nKey)) continue;
        discovered.add(nKey);
        cameFrom.set(nKey, curKey);
        queue.push(nKey);
      }
    }

    const path: string[] = [];
    if (found) {
      let cur: string | undefined = goalKey;
      while (cur && cur !== startKey) {
        if (cur !== goalKey) path.push(cur);
        cur = cameFrom.get(cur);
      }
      path.reverse();
    }

    return {
      visitedOrder,
      path,
      found,
      cost: found ? computePathCost(path, start, goal, weights) : 0,
      elapsedMs: Math.round((performance.now() - t0) * 100) / 100,
    };
  }

  // Weighted algorithms: astar, wastar, dijkstra, greedy
  interface QueueNode {
    p: Point;
    key: string;
    g: number;
    h: number;
    f: number;
  }

  const gScore = new Map<string, number>([[startKey, 0]]);
  const cameFrom = new Map<string, string>();
  const closed = new Set<string>();
  const startH = computeHeuristic(start, goal, allowDiagonal);
  const weightFactor = algo === 'wastar' ? 1.8 : 1;

  const open: QueueNode[] = [
    {
      p: start,
      key: startKey,
      g: 0,
      h: startH,
      f:
        algo === 'dijkstra'
          ? 0
          : algo === 'greedy'
            ? startH
            : weightFactor * startH,
    },
  ];

  let found = false;

  while (open.length > 0) {
    let bestIdx = 0;
    for (let i = 1; i < open.length; i++) {
      if (
        open[i].f < open[bestIdx].f ||
        ((algo === 'astar' || algo === 'wastar') &&
          open[i].f === open[bestIdx].f &&
          open[i].h < open[bestIdx].h)
      ) {
        bestIdx = i;
      }
    }
    const current = open.splice(bestIdx, 1)[0];

    // Skip stale entries replaced by a strictly cheaper path
    if (closed.has(current.key)) continue;
    closed.add(current.key);

    if (current.key !== startKey && current.key !== goalKey) {
      visitedOrder.push(current.key);
    }

    if (current.key === goalKey) {
      found = true;
      break;
    }

    for (const { p: n, stepFactor } of getNeighbors(current.p, walls, allowDiagonal)) {
      const nKey = keyOf(n);
      if (closed.has(nKey)) continue;

      const cellCost = weights.has(nKey) ? WEIGHT_COST : 1;
      const tentativeG = current.g + stepFactor * cellCost;
      const prevG = gScore.get(nKey);

      if (prevG === undefined || tentativeG < prevG) {
        cameFrom.set(nKey, current.key);
        gScore.set(nKey, tentativeG);
        const h = computeHeuristic(n, goal, allowDiagonal);
        const f =
          algo === 'dijkstra'
            ? tentativeG
            : algo === 'greedy'
              ? h
              : tentativeG + weightFactor * h;
        open.push({ p: n, key: nKey, g: tentativeG, h, f });
      }
    }
  }

  const path: string[] = [];
  if (found) {
    let cur: string | undefined = goalKey;
    while (cur && cur !== startKey) {
      if (cur !== goalKey) path.push(cur);
      cur = cameFrom.get(cur);
    }
    path.reverse();
  }

  return {
    visitedOrder,
    path,
    found,
    cost: found ? computePathCost(path, start, goal, weights) : 0,
    elapsedMs: Math.round((performance.now() - t0) * 100) / 100,
  };
}

export function benchmarkAllPathfinding(
  walls: Set<string>,
  weights: Set<string>,
  start: Point = DEFAULT_START,
  goal: Point = DEFAULT_GOAL,
  allowDiagonal = false
): BenchmarkRow[] {
  return ALGO_ORDER.map((algo) => {
    const res = runPathfinding(algo, walls, weights, start, goal, allowDiagonal);
    return {
      algo,
      visited: res.visitedOrder.length,
      steps: res.found ? res.path.length + 1 : 0,
      cost: res.found ? res.cost : 0,
      found: res.found,
      elapsedMs: res.elapsedMs,
    };
  });
}
