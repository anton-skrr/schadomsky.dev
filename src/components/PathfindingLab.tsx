import { useCallback, useEffect, useRef, useState } from 'react';
import { BarChart3, Grid3x3, Play, RotateCcw, Shuffle, Trash2 } from 'lucide-react';
import {
  ALGO_META,
  ALGO_ORDER,
  COLS,
  DEFAULT_GOAL,
  DEFAULT_START,
  ROWS,
  WEIGHT_COST,
  benchmarkAllPathfinding,
  createInitialWalls,
  createInitialWeights,
  createRandomWalls,
  createRecursiveMaze,
  keyOf,
  runPathfinding,
  type AlgoKind,
  type BenchmarkRow,
  type Point,
} from '../algorithms/pathfinding';
import type { Theme } from '../hooks/useTheme';

export { ALGO_META, ALGO_ORDER, type AlgoKind };

const CELL_SIZE = 24;

export interface AutoRunRequest {
  id: number;
  algo: AlgoKind;
  benchmark?: boolean;
}

interface PathfindingLabProps {
  theme: Theme;
  autoRunRequest: AutoRunRequest | null;
}

type SpeedMultiplier = 1 | 2 | 4;

export function PathfindingLab({ theme, autoRunRequest }: PathfindingLabProps) {
  const [algo, setAlgo] = useState<AlgoKind>('astar');
  const [start, setStart] = useState<Point>(DEFAULT_START);
  const [goal, setGoal] = useState<Point>(DEFAULT_GOAL);
  const [walls, setWalls] = useState<Set<string>>(() => createInitialWalls(DEFAULT_START, DEFAULT_GOAL));
  const [weights, setWeights] = useState<Set<string>>(() => createInitialWeights(DEFAULT_START, DEFAULT_GOAL));
  const [brushMode, setBrushMode] = useState<'wall' | 'weight'>('wall');
  const [allowDiagonal, setAllowDiagonal] = useState(false);
  const [speed, setSpeed] = useState<SpeedMultiplier>(1);

  const [visited, setVisited] = useState<Set<string>>(() => new Set());
  const [frontier, setFrontier] = useState<Set<string>>(() => new Set());
  const [path, setPath] = useState<Set<string>>(() => new Set());
  const [status, setStatus] = useState<'Bereit' | 'Läuft…' | 'Pfad gefunden' | 'Kein Pfad'>('Bereit');
  const [visitedCount, setVisitedCount] = useState(0);
  const [pathSteps, setPathSteps] = useState(0);
  const [pathCost, setPathCost] = useState(0);

  const [showBenchmark, setShowBenchmark] = useState(false);
  const [benchmarkRows, setBenchmarkRows] = useState<BenchmarkRow[]>([]);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const timerRef = useRef<number | null>(null);
  const dragModeRef = useRef<'none' | 'add' | 'remove' | 'start' | 'goal'>('none');
  const lastAutoIdRef = useRef<number>(0);

  const isEndpoint = useCallback(
    (r: number, c: number) =>
      (r === start.r && c === start.c) || (r === goal.r && c === goal.c),
    [goal.c, goal.r, start.c, start.r]
  );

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
    setPathSteps(0);
    setPathCost(0);
    setStatus('Bereit');
  }, [stopAnimation]);

  const handleStart = useCallback(
    (opts?: {
      walls?: Set<string>;
      weights?: Set<string>;
      algo?: AlgoKind;
      start?: Point;
      goal?: Point;
      allowDiagonal?: boolean;
      speed?: SpeedMultiplier;
    }) => {
      stopAnimation();
      const activeWalls = opts?.walls ?? walls;
      const activeWeights = opts?.weights ?? weights;
      const activeAlgo = opts?.algo ?? algo;
      const activeStart = opts?.start ?? start;
      const activeGoal = opts?.goal ?? goal;
      const activeDiag = opts?.allowDiagonal ?? allowDiagonal;
      const activeSpeed = opts?.speed ?? speed;

      const result = runPathfinding(
        activeAlgo,
        activeWalls,
        activeWeights,
        activeStart,
        activeGoal,
        activeDiag
      );

      setVisited(new Set());
      setFrontier(new Set());
      setPath(new Set());
      setVisitedCount(0);
      setPathSteps(0);
      setPathCost(0);
      setStatus('Läuft…');

      let vIdx = 0;
      let pIdx = 0;
      const currentVisited = new Set<string>();
      const currentPath = new Set<string>();
      const batch = activeSpeed === 1 ? 2 : activeSpeed === 2 ? 5 : 14;
      const delay = activeSpeed === 4 ? 14 : 22;

      timerRef.current = window.setInterval(() => {
        if (vIdx < result.visitedOrder.length) {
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
          const pBatch = activeSpeed === 4 ? 3 : activeSpeed === 2 ? 2 : 1;
          for (let b = 0; b < pBatch && pIdx < result.path.length; b++) {
            currentPath.add(result.path[pIdx++]);
          }
          setPath(new Set(currentPath));
          setPathSteps(currentPath.size + 1);
        } else {
          setFrontier(new Set());
          stopAnimation();
          setStatus(result.found ? 'Pfad gefunden' : 'Kein Pfad');
          if (result.found) {
            setPathSteps(result.path.length + (keyOf(activeStart) === keyOf(activeGoal) ? 0 : 1));
            setPathCost(result.cost);
          }
        }
      }, delay);
    },
    [algo, allowDiagonal, goal, speed, start, stopAnimation, walls, weights]
  );

  const runBenchmark = useCallback(
    (opts?: {
      walls?: Set<string>;
      weights?: Set<string>;
      start?: Point;
      goal?: Point;
      allowDiagonal?: boolean;
    }) => {
      const rows = benchmarkAllPathfinding(
        opts?.walls ?? walls,
        opts?.weights ?? weights,
        opts?.start ?? start,
        opts?.goal ?? goal,
        opts?.allowDiagonal ?? allowDiagonal
      );
      setBenchmarkRows(rows);
      setShowBenchmark(true);
    },
    [allowDiagonal, goal, start, walls, weights]
  );

  useEffect(() => {
    if (autoRunRequest && autoRunRequest.id > 0 && autoRunRequest.id !== lastAutoIdRef.current) {
      lastAutoIdRef.current = autoRunRequest.id;
      if (autoRunRequest.benchmark) {
        runBenchmark();
      } else {
        setAlgo(autoRunRequest.algo);
        handleStart({ algo: autoRunRequest.algo });
      }
    }
  }, [autoRunRequest, handleStart, runBenchmark]);

  useEffect(() => {
    if (showBenchmark) {
      setBenchmarkRows(benchmarkAllPathfinding(walls, weights, start, goal, allowDiagonal));
    }
  }, [allowDiagonal, goal, showBenchmark, start, walls, weights]);

  useEffect(() => {
    return () => stopAnimation();
  }, [stopAnimation]);

  // Crisp HiDPI Canvas drawing synced to CSS theme tokens
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const styles = getComputedStyle(document.documentElement);
    const colBg = styles.getPropertyValue('--canvas-bg').trim() || '#0f131a';
    const colGrid = styles.getPropertyValue('--canvas-grid').trim() || '#1e2633';
    const colWall = styles.getPropertyValue('--canvas-wall').trim() || '#3a4659';
    const colWeight = styles.getPropertyValue('--canvas-weight').trim() || 'rgba(168,85,247,0.28)';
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
        } else {
          if (weights.has(k)) {
            ctx.fillStyle = colWeight;
            ctx.fillRect(x + 1, y + 1, CELL_SIZE - 2, CELL_SIZE - 2);
            // Subtle inner diamond so weighted terrain stays distinguishable under visited overlay
            ctx.fillStyle = colWeight;
            ctx.beginPath();
            ctx.moveTo(x + CELL_SIZE / 2, y + 5);
            ctx.lineTo(x + CELL_SIZE - 5, y + CELL_SIZE / 2);
            ctx.lineTo(x + CELL_SIZE / 2, y + CELL_SIZE - 5);
            ctx.lineTo(x + 5, y + CELL_SIZE / 2);
            ctx.closePath();
            ctx.fill();
          }

          if (path.has(k)) {
            ctx.fillStyle = colPath;
            ctx.fillRect(x + 2.5, y + 2.5, CELL_SIZE - 5, CELL_SIZE - 5);
          } else if (frontier.has(k)) {
            ctx.fillStyle = colFrontier;
            ctx.fillRect(x + 1, y + 1, CELL_SIZE - 2, CELL_SIZE - 2);
          } else if (visited.has(k)) {
            ctx.fillStyle = colVisited;
            ctx.fillRect(x + 1, y + 1, CELL_SIZE - 2, CELL_SIZE - 2);
          }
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
      start.c * CELL_SIZE + CELL_SIZE / 2,
      start.r * CELL_SIZE + CELL_SIZE / 2,
      CELL_SIZE * 0.34,
      0,
      Math.PI * 2
    );
    ctx.fill();

    // Goal marker
    ctx.fillStyle = colGoal;
    ctx.beginPath();
    ctx.arc(
      goal.c * CELL_SIZE + CELL_SIZE / 2,
      goal.r * CELL_SIZE + CELL_SIZE / 2,
      CELL_SIZE * 0.34,
      0,
      Math.PI * 2
    );
    ctx.fill();

    ctx.restore();
  }, [frontier, goal.c, goal.r, path, start.c, start.r, theme, visited, walls, weights]);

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
    const mode = dragModeRef.current;
    const k = keyOf(p);

    if (mode === 'start') {
      if ((p.r === goal.r && p.c === goal.c) || walls.has(k)) return;
      setStart(p);
      setWeights((prev) => {
        if (!prev.has(k)) return prev;
        const next = new Set(prev);
        next.delete(k);
        return next;
      });
      return;
    }

    if (mode === 'goal') {
      if ((p.r === start.r && p.c === start.c) || walls.has(k)) return;
      setGoal(p);
      setWeights((prev) => {
        if (!prev.has(k)) return prev;
        const next = new Set(prev);
        next.delete(k);
        return next;
      });
      return;
    }

    if (isEndpoint(p.r, p.c)) return;

    if (brushMode === 'wall') {
      setWalls((prev) => {
        const next = new Set(prev);
        if (mode === 'add') next.add(k);
        else next.delete(k);
        return next;
      });
      if (mode === 'add') {
        setWeights((prev) => {
          if (!prev.has(k)) return prev;
          const next = new Set(prev);
          next.delete(k);
          return next;
        });
      }
    } else {
      if (walls.has(k)) return;
      setWeights((prev) => {
        const next = new Set(prev);
        if (mode === 'add') next.add(k);
        else next.delete(k);
        return next;
      });
    }
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const p = getCellFromPointer(e);
    if (!p) return;
    clearTrace();
    e.currentTarget.setPointerCapture(e.pointerId);

    if (p.r === start.r && p.c === start.c) {
      dragModeRef.current = 'start';
      return;
    }
    if (p.r === goal.r && p.c === goal.c) {
      dragModeRef.current = 'goal';
      return;
    }

    const k = keyOf(p);
    if (brushMode === 'wall') {
      dragModeRef.current = walls.has(k) ? 'remove' : 'add';
    } else {
      dragModeRef.current = weights.has(k) ? 'remove' : 'add';
    }
    applyDraw(p);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (dragModeRef.current === 'none') return;
    const p = getCellFromPointer(e);
    if (p) applyDraw(p);
  };

  const handlePointerUp = () => {
    dragModeRef.current = 'none';
  };

  const cycleSpeed = () => {
    setSpeed((prev) => (prev === 1 ? 2 : prev === 2 ? 4 : 1));
  };

  const minCost = benchmarkRows
    .filter((r) => r.found)
    .reduce((acc, r) => Math.min(acc, r.cost), Infinity);
  const minVisited = benchmarkRows
    .filter((r) => r.found)
    .reduce((acc, r) => Math.min(acc, r.visited), Infinity);

  return (
    <div className="algo-body">
      <div className="algo-toolbar">
        <div className="algo-group" role="group" aria-label="Suchalgorithmus wählen">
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
              setWeights(new Set());
              setWalls(createRecursiveMaze(start, goal));
            }}
            title="Labyrinth generieren (Recursive Backtracker)"
            aria-label="Labyrinth generieren"
          >
            <Grid3x3 size={13} aria-hidden="true" />
          </button>
          <button
            type="button"
            className="algo-pill"
            onClick={() => {
              clearTrace();
              setWalls(createRandomWalls(start, goal));
            }}
            title="Zufällige Hindernisse"
            aria-label="Zufällige Hindernisse"
          >
            <Shuffle size={13} aria-hidden="true" />
          </button>
          <button
            type="button"
            className="algo-pill"
            onClick={() => {
              clearTrace();
              setWalls(new Set());
              setWeights(new Set());
            }}
            title="Gitter leeren"
            aria-label="Gitter leeren"
          >
            <Trash2 size={13} aria-hidden="true" />
          </button>
          <button
            type="button"
            className="algo-pill"
            onClick={() => {
              clearTrace();
              setStart(DEFAULT_START);
              setGoal(DEFAULT_GOAL);
              setWalls(createInitialWalls(DEFAULT_START, DEFAULT_GOAL));
              setWeights(createInitialWeights(DEFAULT_START, DEFAULT_GOAL));
            }}
            title="Standard-Gitter zurücksetzen"
            aria-label="Standard-Gitter zurücksetzen"
          >
            <RotateCcw size={13} aria-hidden="true" />
          </button>
        </div>
      </div>

      <div className="algo-subbar">
        <div className="algo-group" role="group" aria-label="Pinsel und Bewegung">
          <button
            type="button"
            className={`algo-mini-btn ${brushMode === 'wall' ? 'active' : ''}`}
            onClick={() => setBrushMode('wall')}
          >
            Wand
          </button>
          <button
            type="button"
            className={`algo-mini-btn ${brushMode === 'weight' ? 'active' : ''}`}
            onClick={() => setBrushMode('weight')}
            title={`Gewichtete Sumpf-Felder mit Kosten ${WEIGHT_COST}`}
          >
            Sumpf ×{WEIGHT_COST}
          </button>
          <button
            type="button"
            className={`algo-mini-btn ${allowDiagonal ? 'active' : ''}`}
            onClick={() => {
              clearTrace();
              setAllowDiagonal((prev) => !prev);
            }}
            title="4- oder 8-Richtungen-Bewegung umschalten"
          >
            {allowDiagonal ? '8-Dir' : '4-Dir'}
          </button>
          <button
            type="button"
            className="algo-mini-btn"
            onClick={cycleSpeed}
            title="Animationsgeschwindigkeit ändern"
          >
            {speed}×
          </button>
        </div>

        <button
          type="button"
          className={`algo-mini-btn ${showBenchmark ? 'active' : ''}`}
          onClick={() => {
            if (showBenchmark) setShowBenchmark(false);
            else runBenchmark();
          }}
        >
          <BarChart3 size={12} aria-hidden="true" />
          <span>Vergleich</span>
        </button>
      </div>

      <p className="algo-caption">{ALGO_META[algo].description}</p>

      <div className="algo-canvas-wrap">
        <canvas
          ref={canvasRef}
          className="algo-canvas"
          aria-label="Interaktives Pathfinding-Gitter. Start/Ziel ziehen oder Wände und Sumpf-Felder zeichnen."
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
          <span>Schritte: <strong>{pathSteps > 0 ? pathSteps : '–'}</strong></span>
          {' · '}
          <span>Kosten: <strong>{pathCost > 0 ? pathCost : '–'}</strong></span>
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
            <span className="legend-swatch" style={{ background: 'var(--canvas-weight)' }} />
            Sumpf ×{WEIGHT_COST}
          </span>
          <span className="legend-item">
            <span className="legend-swatch" style={{ background: 'var(--canvas-path)' }} />
            Pfad
          </span>
        </div>
      </div>

      {showBenchmark && benchmarkRows.length > 0 && (
        <div className="algo-bench" aria-label="Algorithmus-Vergleich auf dem aktuellen Gitter">
          <table className="bench-table">
            <thead>
              <tr>
                <th>Algorithmus</th>
                <th>Besucht</th>
                <th>Schritte</th>
                <th>Kosten</th>
                <th>Zeit</th>
              </tr>
            </thead>
            <tbody>
              {benchmarkRows.map((row) => (
                <tr
                  key={row.algo}
                  className={row.algo === algo ? 'current' : ''}
                  onClick={() => {
                    setAlgo(row.algo);
                    handleStart({ algo: row.algo });
                  }}
                  title={`${ALGO_META[row.algo].label} starten`}
                >
                  <td>{ALGO_META[row.algo].label}</td>
                  <td className={row.found && row.visited === minVisited ? 'best' : ''}>
                    {row.visited}
                  </td>
                  <td>{row.found ? row.steps : '–'}</td>
                  <td className={row.found && row.cost === minCost ? 'best' : ''}>
                    {row.found ? row.cost : 'kein Pfad'}
                  </td>
                  <td>{row.elapsedMs.toFixed(2)} ms</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
