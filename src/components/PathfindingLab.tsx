import { useCallback, useEffect, useRef, useState } from 'react';
import { Play, RotateCcw, Shuffle, Trash2 } from 'lucide-react';
import type { Theme } from '../hooks/useTheme';

export type AlgoKind = 'astar' | 'dijkstra' | 'bfs' | 'dfs' | 'greedy' | 'bibfs';

export const ALGO_META: Record<AlgoKind, { label: string; description: string }> = {
  astar: {
    label: 'A*',
    description: 'f(n) = g(n) + h(n) (Manhattan) · optimal & zielgerichtet',
  },
  dijkstra: {
    label: 'Dijkstra',
    description: 'f(n) = g(n) · gleichmäßige Expansion, garantiert optimal',
  },
  bfs: {
    label: 'BFS',
    description: 'Breitensuche (FIFO-Queue) · schichtweise, optimal',
  },
  dfs: {
    label: 'DFS',
    description: 'Tiefensuche (LIFO-Stack) · erkundet tief, nicht optimal',
  },
  greedy: {
    label: 'Greedy',
    description: 'Best-First f(n) = h(n) · sehr schnell, nicht immer optimal',
  },
  bibfs: {
    label: 'Bi-BFS',
    description: 'Bidirektionale Breitensuche (Start ↔ Ziel) · optimal',
  },
};

const ALGO_ORDER: AlgoKind[] = ['astar', 'dijkstra', 'bfs', 'dfs', 'greedy', 'bibfs'];

interface Point {
  r: number;
  c: number;
}

const ROWS = 11;
const COLS = 21;
const START: Point = { r: 5, c: 2 };
const GOAL: Point = { r: 5, c: 18 };
const CELL_SIZE = 24;

function keyOf(p: Point): string {
  return `${p.r},${p.c}`;
}

function parseKey(key: string): Point {
  const [r, c] = key.split(',').map(Number);
  return { r, c };
}

function isSpecial(r: number, c: number): boolean {
  return (r === START.r && c === START.c) || (r === GOAL.r && c === GOAL.c);
}

function createInitialWalls(): Set<string> {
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
    if (!isSpecial(r, c)) walls.add(`${r},${c}`);
  }
  return walls;
}

function createRandomWalls(): Set<string> {
  const walls = new Set<string>();
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      if (isSpecial(r, c)) continue;
      if (Math.abs(c - START.c) <= 1 && Math.abs(r - START.r) <= 1) continue;
      if (Math.abs(c - GOAL.c) <= 1 && Math.abs(r - GOAL.r) <= 1) continue;
      if (Math.random() < 0.27) {
        walls.add(`${r},${c}`);
      }
    }
  }
  return walls;
}

function runPathfinding(algo: AlgoKind, walls: Set<string>) {
  const dirs: Point[] = [
    { r: -1, c: 0 },
    { r: 0, c: 1 },
    { r: 1, c: 0 },
    { r: 0, c: -1 },
  ];
  const heuristic = (a: Point, b: Point) => Math.abs(a.r - b.r) + Math.abs(a.c - b.c);

  const startKey = keyOf(START);
  const goalKey = keyOf(GOAL);
  const visitedOrder: string[] = [];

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

      for (const d of dirs) {
        const nr = cur.r + d.r;
        const nc = cur.c + d.c;
        if (nr < 0 || nr >= ROWS || nc < 0 || nc >= COLS) continue;
        const nKey = `${nr},${nc}`;
        if (walls.has(nKey) || ownVis.has(nKey)) continue;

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

    return { visitedOrder, path, found: meetKey !== null };
  }

  if (algo === 'dfs') {
    const stack: string[] = [startKey];
    const discovered = new Set<string>([startKey]);
    const cameFrom = new Map<string, string>();
    const dfsDirs: Point[] = [
      { r: 0, c: -1 },
      { r: 1, c: 0 },
      { r: 0, c: 1 },
      { r: -1, c: 0 },
    ];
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
      for (const d of dfsDirs) {
        const nr = cur.r + d.r;
        const nc = cur.c + d.c;
        if (nr < 0 || nr >= ROWS || nc < 0 || nc >= COLS) continue;
        const nKey = `${nr},${nc}`;
        if (walls.has(nKey) || discovered.has(nKey)) continue;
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

    return { visitedOrder, path, found };
  }

  const gScore = new Map<string, number>([[startKey, 0]]);
  const cameFrom = new Map<string, string>();
  const closed = new Set<string>();

  interface Node {
    p: Point;
    key: string;
    g: number;
    h: number;
    f: number;
  }

  const startH = heuristic(START, GOAL);
  const open: Node[] = [
    {
      p: START,
      key: startKey,
      g: 0,
      h: startH,
      f: algo === 'astar' || algo === 'greedy' ? startH : 0,
    },
  ];
  const inOpen = new Set<string>([startKey]);

  let found = false;

  while (open.length > 0) {
    let current: Node;
    if (algo === 'bfs') {
      current = open.shift()!;
    } else {
      let bestIdx = 0;
      for (let i = 1; i < open.length; i++) {
        if (
          open[i].f < open[bestIdx].f ||
          (algo === 'astar' && open[i].f === open[bestIdx].f && open[i].h < open[bestIdx].h)
        ) {
          bestIdx = i;
        }
      }
      current = open.splice(bestIdx, 1)[0];
    }
    inOpen.delete(current.key);

    if (closed.has(current.key)) continue;
    closed.add(current.key);
    if (current.key !== startKey && current.key !== goalKey) {
      visitedOrder.push(current.key);
    }

    if (current.key === goalKey) {
      found = true;
      break;
    }

    for (const d of dirs) {
      const nr = current.p.r + d.r;
      const nc = current.p.c + d.c;
      if (nr < 0 || nr >= ROWS || nc < 0 || nc >= COLS) continue;
      const nKey = `${nr},${nc}`;
      if (walls.has(nKey) || closed.has(nKey)) continue;

      const tentativeG = current.g + 1;
      const prevG = gScore.get(nKey);
      if (prevG === undefined || tentativeG < prevG) {
        cameFrom.set(nKey, current.key);
        gScore.set(nKey, tentativeG);
        const h = heuristic({ r: nr, c: nc }, GOAL);
        const f =
          algo === 'astar'
            ? tentativeG + h
            : algo === 'greedy'
              ? h
              : tentativeG;
        if (!inOpen.has(nKey)) {
          open.push({ p: { r: nr, c: nc }, key: nKey, g: tentativeG, h, f });
          inOpen.add(nKey);
        }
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

  return { visitedOrder, path, found };
}

export interface AutoRunRequest {
  id: number;
  algo: AlgoKind;
}

interface PathfindingLabProps {
  theme: Theme;
  autoRunRequest: AutoRunRequest | null;
}

export function PathfindingLab({ theme, autoRunRequest }: PathfindingLabProps) {
  const [algo, setAlgo] = useState<AlgoKind>('astar');
  const [walls, setWalls] = useState<Set<string>>(() => createInitialWalls());
  const [visited, setVisited] = useState<Set<string>>(() => new Set());
  const [frontier, setFrontier] = useState<Set<string>>(() => new Set());
  const [path, setPath] = useState<Set<string>>(() => new Set());
  const [status, setStatus] = useState<'Bereit' | 'Läuft…' | 'Pfad gefunden' | 'Kein Pfad'>('Bereit');
  const [visitedCount, setVisitedCount] = useState(0);
  const [pathLength, setPathLength] = useState(0);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const timerRef = useRef<number | null>(null);
  const isDrawingRef = useRef<boolean>(false);
  const drawModeRef = useRef<'add' | 'remove'>('add');
  const lastAutoIdRef = useRef<number>(0);

  const stopAnimation = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const clearTrace = useCallback(() => {
    stopAnimation();
    setVisited(new Set());
    setFrontier(new Set());
    setPath(new Set());
    setVisitedCount(0);
    setPathLength(0);
    setStatus('Bereit');
  }, [stopAnimation]);

  const handleStart = useCallback(
    (overrideWalls?: Set<string>, overrideAlgo?: AlgoKind) => {
      stopAnimation();
      const activeWalls = overrideWalls ?? walls;
      const activeAlgo = overrideAlgo ?? algo;
      const result = runPathfinding(activeAlgo, activeWalls);

      setVisited(new Set());
      setFrontier(new Set());
      setPath(new Set());
      setVisitedCount(0);
      setPathLength(0);
      setStatus('Läuft…');

      let vIdx = 0;
      let pIdx = 0;
      const currentVisited = new Set<string>();
      const currentPath = new Set<string>();

      timerRef.current = window.setInterval(() => {
        if (vIdx < result.visitedOrder.length) {
          const batch = 2;
          const nextFrontier = new Set<string>();
          for (let b = 0; b < batch && vIdx < result.visitedOrder.length; b++) {
            const k = result.visitedOrder[vIdx++];
            currentVisited.add(k);
            nextFrontier.add(k);
          }
          setVisited(new Set(currentVisited));
          setFrontier(nextFrontier);
          setVisitedCount(currentVisited.size);
        } else if (result.found && pIdx < result.path.length) {
          setFrontier(new Set());
          const k = result.path[pIdx++];
          currentPath.add(k);
          setPath(new Set(currentPath));
          setPathLength(currentPath.size + 1);
        } else {
          setFrontier(new Set());
          stopAnimation();
          setStatus(result.found ? 'Pfad gefunden' : 'Kein Pfad');
          if (result.found && result.path.length === 0) {
            setPathLength(1);
          }
        }
      }, 24);
    },
    [algo, stopAnimation, walls]
  );

  useEffect(() => {
    if (autoRunRequest && autoRunRequest.id > 0 && autoRunRequest.id !== lastAutoIdRef.current) {
      lastAutoIdRef.current = autoRunRequest.id;
      const freshWalls = createInitialWalls();
      setWalls(freshWalls);
      setAlgo(autoRunRequest.algo);
      handleStart(freshWalls, autoRunRequest.algo);
    }
  }, [autoRunRequest, handleStart]);

  useEffect(() => {
    return () => stopAnimation();
  }, [stopAnimation]);

  // Draw canvas with crisp HiDPI scaling synced to CSS theme tokens
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const styles = getComputedStyle(document.documentElement);
    const colBg = styles.getPropertyValue('--canvas-bg').trim() || '#0d131b';
    const colGrid = styles.getPropertyValue('--canvas-grid').trim() || '#1e293b';
    const colWall = styles.getPropertyValue('--canvas-wall').trim() || '#334155';
    const colVisited = styles.getPropertyValue('--canvas-visited').trim() || 'rgba(45,212,191,0.24)';
    const colFrontier = styles.getPropertyValue('--canvas-frontier').trim() || 'rgba(45,212,191,0.52)';
    const colPath = styles.getPropertyValue('--canvas-path').trim() || '#f59e0b';
    const colStart = styles.getPropertyValue('--canvas-start').trim() || '#22c55e';
    const colGoal = styles.getPropertyValue('--canvas-goal').trim() || '#f43f5e';

    const logicalW = COLS * CELL_SIZE;
    const logicalH = ROWS * CELL_SIZE;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    if (canvas.width !== logicalW * dpr || canvas.height !== logicalH * dpr) {
      canvas.width = logicalW * dpr;
      canvas.height = logicalH * dpr;
    }

    ctx.save();
    ctx.scale(dpr, dpr);
    ctx.fillStyle = colBg;
    ctx.fillRect(0, 0, logicalW, logicalH);

    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        const k = `${r},${c}`;
        const x = c * CELL_SIZE;
        const y = r * CELL_SIZE;

        if (walls.has(k)) {
          ctx.fillStyle = colWall;
          ctx.fillRect(x + 1, y + 1, CELL_SIZE - 2, CELL_SIZE - 2);
        } else if (path.has(k)) {
          ctx.fillStyle = colPath;
          ctx.fillRect(x + 2, y + 2, CELL_SIZE - 4, CELL_SIZE - 4);
        } else if (frontier.has(k)) {
          ctx.fillStyle = colFrontier;
          ctx.fillRect(x + 1, y + 1, CELL_SIZE - 2, CELL_SIZE - 2);
        } else if (visited.has(k)) {
          ctx.fillStyle = colVisited;
          ctx.fillRect(x + 1, y + 1, CELL_SIZE - 2, CELL_SIZE - 2);
        }

        ctx.strokeStyle = colGrid;
        ctx.lineWidth = 1;
        ctx.strokeRect(x + 0.5, y + 0.5, CELL_SIZE - 1, CELL_SIZE - 1);
      }
    }

    // Start marker
    ctx.fillStyle = colStart;
    ctx.beginPath();
    ctx.arc(
      START.c * CELL_SIZE + CELL_SIZE / 2,
      START.r * CELL_SIZE + CELL_SIZE / 2,
      CELL_SIZE * 0.34,
      0,
      Math.PI * 2
    );
    ctx.fill();

    // Goal marker
    ctx.fillStyle = colGoal;
    ctx.beginPath();
    ctx.arc(
      GOAL.c * CELL_SIZE + CELL_SIZE / 2,
      GOAL.r * CELL_SIZE + CELL_SIZE / 2,
      CELL_SIZE * 0.34,
      0,
      Math.PI * 2
    );
    ctx.fill();

    ctx.restore();
  }, [frontier, path, theme, visited, walls]);

  const getCellFromPointer = (e: React.PointerEvent<HTMLCanvasElement>): Point | null => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * COLS;
    const y = ((e.clientY - rect.top) / rect.height) * ROWS;
    const c = Math.floor(x);
    const r = Math.floor(y);
    if (r < 0 || r >= ROWS || c < 0 || c >= COLS) return null;
    return { r, c };
  };

  const applyDraw = (p: Point) => {
    if (isSpecial(p.r, p.c)) return;
    const k = keyOf(p);
    setWalls((prev) => {
      const next = new Set(prev);
      if (drawModeRef.current === 'add') next.add(k);
      else next.delete(k);
      return next;
    });
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const p = getCellFromPointer(e);
    if (!p || isSpecial(p.r, p.c)) return;
    clearTrace();
    isDrawingRef.current = true;
    drawModeRef.current = walls.has(keyOf(p)) ? 'remove' : 'add';
    e.currentTarget.setPointerCapture(e.pointerId);
    applyDraw(p);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawingRef.current) return;
    const p = getCellFromPointer(e);
    if (p) applyDraw(p);
  };

  const handlePointerUp = () => {
    isDrawingRef.current = false;
  };

  return (
    <div className="algo-body">
      <div className="algo-toolbar">
        <div className="algo-group" role="group" aria-label="Algorithmus wählen">
          {ALGO_ORDER.map((id) => (
            <button
              key={id}
              type="button"
              className={`algo-pill ${algo === id ? 'active' : ''}`}
              onClick={() => {
                setAlgo(id);
                clearTrace();
              }}
            >
              {ALGO_META[id].label}
            </button>
          ))}
        </div>

        <div className="algo-group">
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={() => handleStart()}
          >
            <Play size={13} aria-hidden="true" />
            <span>Start</span>
          </button>
          <button
            type="button"
            className="algo-pill"
            onClick={() => {
              clearTrace();
              setWalls(createRandomWalls());
            }}
            title="Zufalls-Labyrinth"
          >
            <Shuffle size={13} aria-hidden="true" />
          </button>
          <button
            type="button"
            className="algo-pill"
            onClick={() => {
              clearTrace();
              setWalls(new Set());
            }}
            title="Gitter leeren"
          >
            <Trash2 size={13} aria-hidden="true" />
          </button>
          <button
            type="button"
            className="algo-pill"
            onClick={() => {
              clearTrace();
              setWalls(createInitialWalls());
            }}
            title="Standard-Labyrinth zurücksetzen"
          >
            <RotateCcw size={13} aria-hidden="true" />
          </button>
        </div>
      </div>

      <p className="algo-caption">{ALGO_META[algo].description}</p>

      <div className="algo-canvas-wrap">
        <canvas
          ref={canvasRef}
          className="algo-canvas"
          aria-label="Interaktives Pathfinding-Gitter. Klicken und ziehen, um Wände zu zeichnen."
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
        />
      </div>

      <div className="algo-stats">
        <div>
          <span>Besucht: <strong>{visitedCount}</strong></span>
          {' · '}
          <span>Pfad: <strong>{pathLength > 0 ? pathLength : '–'}</strong></span>
          {' · '}
          <span>Status: <strong>{status}</strong></span>
        </div>
        <div className="algo-legend">
          <span className="legend-item">
            <span className="legend-swatch" style={{ background: 'var(--canvas-start)' }} />
            Start
          </span>
          <span className="legend-item">
            <span className="legend-swatch" style={{ background: 'var(--canvas-goal)' }} />
            Ziel
          </span>
          <span className="legend-item">
            <span className="legend-swatch" style={{ background: 'var(--canvas-path)' }} />
            Pfad
          </span>
        </div>
      </div>
    </div>
  );
}
