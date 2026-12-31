import { useCallback, useEffect, useRef, useState } from 'react';
import { Pause, Play, RotateCcw } from 'lucide-react';
import {
  SORT_META,
  SORT_ORDER,
  generateSortArray,
  recordSortSteps,
  type SortAlgoKind,
  type SortPreset,
  type SortStep,
} from '../algorithms/sorting';
import type { Theme } from '../hooks/useTheme';

export { SORT_META, SORT_ORDER, type SortAlgoKind };

export interface SortAutoRunRequest {
  id: number;
  algo: SortAlgoKind;
}

interface SortingLabProps {
  theme: Theme;
  autoRunRequest: SortAutoRunRequest | null;
}

const LOGICAL_W = 504;
const LOGICAL_H = 204;
const BAR_COUNT = 32;

const PRESETS: { id: SortPreset; label: string }[] = [
  { id: 'random', label: 'Zufällig' },
  { id: 'nearly', label: 'Fast sortiert' },
  { id: 'reversed', label: 'Umgekehrt' },
];

type SpeedMultiplier = 1 | 2 | 4;

export function SortingLab({ theme, autoRunRequest }: SortingLabProps) {
  const [algo, setAlgo] = useState<SortAlgoKind>('quick');
  const [preset, setPreset] = useState<SortPreset>('random');
  const [speed, setSpeed] = useState<SpeedMultiplier>(2);
  const [baseArray, setBaseArray] = useState<number[]>(() =>
    generateSortArray(BAR_COUNT, 'random')
  );
  const [frame, setFrame] = useState<SortStep>(() => ({
    values: generateSortArray(BAR_COUNT, 'random'),
    active: [],
    sorted: [],
    comparisons: 0,
    writes: 0,
  }));
  const [isRunning, setIsRunning] = useState(false);
  const [status, setStatus] = useState<'Bereit' | 'Läuft…' | 'Pausiert' | 'Sortiert'>('Bereit');

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const timerRef = useRef<number | null>(null);
  const stepsRef = useRef<SortStep[]>([]);
  const stepIdxRef = useRef(0);
  const lastAutoIdRef = useRef(0);

  // Sync initial frame with baseArray on mount
  useEffect(() => {
    setFrame({
      values: baseArray,
      active: [],
      sorted: [],
      comparisons: 0,
      writes: 0,
    });
  }, [baseArray]);

  const stopTimer = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const resetPlayback = useCallback(
    (values: number[]) => {
      stopTimer();
      stepsRef.current = [];
      stepIdxRef.current = 0;
      setIsRunning(false);
      setStatus('Bereit');
      setFrame({
        values,
        active: [],
        sorted: [],
        comparisons: 0,
        writes: 0,
      });
    },
    [stopTimer]
  );

  const playFromCurrent = useCallback(
    (overrideAlgo?: SortAlgoKind, overrideValues?: number[], overrideSpeed?: SpeedMultiplier) => {
      stopTimer();
      const activeAlgo = overrideAlgo ?? algo;
      const activeValues = overrideValues ?? baseArray;
      const activeSpeed = overrideSpeed ?? speed;

      if (stepsRef.current.length === 0 || stepIdxRef.current >= stepsRef.current.length) {
        stepsRef.current = recordSortSteps(activeAlgo, activeValues);
        stepIdxRef.current = 0;
      }

      setIsRunning(true);
      setStatus('Läuft…');
      const stride = activeSpeed === 1 ? 1 : activeSpeed === 2 ? 2 : 5;
      const delay = activeSpeed === 4 ? 14 : 24;

      timerRef.current = window.setInterval(() => {
        const steps = stepsRef.current;
        const nextIdx = Math.min(stepIdxRef.current + stride, steps.length - 1);
        setFrame(steps[nextIdx]);
        stepIdxRef.current = nextIdx + 1;

        if (nextIdx >= steps.length - 1) {
          stopTimer();
          setIsRunning(false);
          setStatus('Sortiert');
        }
      }, delay);
    },
    [algo, baseArray, speed, stopTimer]
  );

  const handleToggleRun = () => {
    if (isRunning) {
      stopTimer();
      setIsRunning(false);
      setStatus('Pausiert');
      return;
    }
    if (status === 'Sortiert') {
      stepsRef.current = [];
      stepIdxRef.current = 0;
    }
    playFromCurrent();
  };

  useEffect(() => {
    if (autoRunRequest && autoRunRequest.id > 0 && autoRunRequest.id !== lastAutoIdRef.current) {
      lastAutoIdRef.current = autoRunRequest.id;
      const fresh = generateSortArray(BAR_COUNT, preset);
      setAlgo(autoRunRequest.algo);
      setBaseArray(fresh);
      stepsRef.current = [];
      stepIdxRef.current = 0;
      playFromCurrent(autoRunRequest.algo, fresh);
    }
  }, [autoRunRequest, playFromCurrent, preset]);

  useEffect(() => {
    return () => stopTimer();
  }, [stopTimer]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const styles = getComputedStyle(document.documentElement);
    const colBg = styles.getPropertyValue('--canvas-bg').trim() || '#0f131a';
    const colBar = styles.getPropertyValue('--canvas-wall').trim() || '#3a4659';
    const colActive = styles.getPropertyValue('--accent').trim() || '#2dd4bf';
    const colPivot = styles.getPropertyValue('--canvas-path').trim() || '#f59e0b';
    const colSorted = styles.getPropertyValue('--canvas-start').trim() || '#22c55e';

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (canvas.width !== LOGICAL_W * dpr || canvas.height !== LOGICAL_H * dpr) {
      canvas.width = LOGICAL_W * dpr;
      canvas.height = LOGICAL_H * dpr;
    }

    ctx.save();
    ctx.scale(dpr, dpr);
    ctx.fillStyle = colBg;
    ctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);

    const values = frame.values;
    const n = values.length;
    const padX = 12;
    const padTop = 14;
    const padBottom = 10;
    const gap = 2;
    const barW = (LOGICAL_W - padX * 2 - gap * (n - 1)) / n;
    const maxH = LOGICAL_H - padTop - padBottom;
    const activeSet = new Set(frame.active);
    const sortedSet = new Set(frame.sorted);

    for (let i = 0; i < n; i++) {
      const h = (values[i] / n) * maxH;
      const x = padX + i * (barW + gap);
      const y = LOGICAL_H - padBottom - h;

      if (activeSet.has(i)) {
        ctx.fillStyle = colActive;
      } else if (frame.pivot === i) {
        ctx.fillStyle = colPivot;
      } else if (sortedSet.has(i)) {
        ctx.fillStyle = colSorted;
      } else {
        ctx.fillStyle = colBar;
      }

      ctx.fillRect(x, y, Math.max(barW, 2), h);
    }

    ctx.restore();
  }, [frame, theme]);

  const generatePreset = (nextPreset: SortPreset) => {
    const fresh = generateSortArray(BAR_COUNT, nextPreset);
    setPreset(nextPreset);
    setBaseArray(fresh);
    resetPlayback(fresh);
  };

  return (
    <div className="algo-body">
      <div className="algo-toolbar">
        <div className="algo-group" role="group" aria-label="Sortieralgorithmus wählen">
          {SORT_ORDER.map((id) => (
            <button
              key={id}
              type="button"
              className={`algo-pill ${algo === id ? 'active' : ''}`}
              onClick={() => {
                setAlgo(id);
                resetPlayback(baseArray);
              }}
            >
              {SORT_META[id].label}
            </button>
          ))}
        </div>

        <div className="algo-group">
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={handleToggleRun}
          >
            {isRunning ? <Pause size={13} aria-hidden="true" /> : <Play size={13} aria-hidden="true" />}
            <span>{isRunning ? 'Pause' : 'Start'}</span>
          </button>
          <button
            type="button"
            className="algo-pill"
            onClick={() => generatePreset(preset)}
            title="Neues Array erzeugen"
            aria-label="Neues Array erzeugen"
          >
            <RotateCcw size={13} aria-hidden="true" />
          </button>
        </div>
      </div>

      <div className="algo-subbar">
        <div className="algo-group" role="group" aria-label="Eingabeverteilung">
          {PRESETS.map((p) => (
            <button
              key={p.id}
              type="button"
              className={`algo-mini-btn ${preset === p.id ? 'active' : ''}`}
              onClick={() => generatePreset(p.id)}
            >
              {p.label}
            </button>
          ))}
        </div>

        <button
          type="button"
          className="algo-mini-btn"
          onClick={() => {
            const next: SpeedMultiplier = speed === 1 ? 2 : speed === 2 ? 4 : 1;
            setSpeed(next);
            if (isRunning) playFromCurrent(algo, baseArray, next);
          }}
          title="Animationsgeschwindigkeit ändern"
        >
          {speed}×
        </button>
      </div>

      <p className="algo-caption">
        <strong>{SORT_META[algo].complexity}</strong> · {SORT_META[algo].description}
      </p>

      <div className="algo-canvas-wrap">
        <canvas
          ref={canvasRef}
          className="algo-canvas"
          aria-label="Interaktive Sortier-Visualisierung"
        />
      </div>

      <div className="algo-stats">
        <div>
          <span>Vergleiche: <strong>{frame.comparisons}</strong></span>
          {' · '}
          <span>Schreibzugriffe: <strong>{frame.writes}</strong></span>
          {' · '}
          <span>Status: <strong>{status}</strong></span>
        </div>
        <div className="algo-legend">
          <span className="legend-item">
            <span className="legend-swatch" style={{ background: 'var(--accent)' }} />
            Aktiv
          </span>
          <span className="legend-item">
            <span className="legend-swatch" style={{ background: 'var(--canvas-path)' }} />
            Pivot
          </span>
          <span className="legend-item">
            <span className="legend-swatch" style={{ background: 'var(--canvas-start)' }} />
            Sortiert
          </span>
        </div>
      </div>
    </div>
  );
}
