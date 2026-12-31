import { useCallback, useEffect, useRef, useState } from 'react';
import { Play, RotateCcw, Shuffle } from 'lucide-react';
import {
  MST_META,
  MST_ORDER,
  buildGraphEdges,
  generateWeightedGraph,
  nodeLabel,
  runMstSteps,
  type GraphEdge,
  type GraphNode,
  type MstAlgoKind,
  type MstStep,
} from '../algorithms/mst';
import type { Theme } from '../hooks/useTheme';

export { MST_META, MST_ORDER, type MstAlgoKind };

export interface MstAutoRunRequest {
  id: number;
  algo: MstAlgoKind;
}

interface GraphLabProps {
  theme: Theme;
  autoRunRequest: MstAutoRunRequest | null;
}

const LOGICAL_W = 504;
const LOGICAL_H = 224;
const MAX_NODES = 16;

export function GraphLab({ theme, autoRunRequest }: GraphLabProps) {
  const [algo, setAlgo] = useState<MstAlgoKind>('kruskal');
  const [speed, setSpeed] = useState<1 | 2>(1);
  const [graph, setGraph] = useState<{ nodes: GraphNode[]; edges: GraphEdge[] }>(() =>
    generateWeightedGraph(LOGICAL_W, LOGICAL_H, 11)
  );
  const [step, setStep] = useState<MstStep>({
    mstEdges: [],
    rejectedEdges: [],
    activeEdge: null,
    visitedNodes: [],
    totalWeight: 0,
    testedCount: 0,
    message: 'Klicke auf Start oder ergänze eigene Knoten per Klick ins Canvas.',
  });

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const timerRef = useRef<number | null>(null);
  const lastAutoIdRef = useRef(0);

  const stopTimer = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const resetTrace = useCallback(() => {
    stopTimer();
    setStep({
      mstEdges: [],
      rejectedEdges: [],
      activeEdge: null,
      visitedNodes: [],
      totalWeight: 0,
      testedCount: 0,
      message: 'Bereit — Klicke auf Start oder füge weitere Knoten hinzu.',
    });
  }, [stopTimer]);

  const handleStart = useCallback(
    (overrideAlgo?: MstAlgoKind, overrideGraph?: { nodes: GraphNode[]; edges: GraphEdge[] }) => {
      stopTimer();
      const activeAlgo = overrideAlgo ?? algo;
      const activeGraph = overrideGraph ?? graph;
      const steps = runMstSteps(activeAlgo, activeGraph.nodes, activeGraph.edges);
      if (steps.length === 0) return;

      let idx = 0;
      setStep(steps[0]);
      const delay = speed === 1 ? 620 : 310;

      timerRef.current = window.setInterval(() => {
        idx++;
        if (idx >= steps.length) {
          stopTimer();
          return;
        }
        setStep(steps[idx]);
      }, delay);
    },
    [algo, graph, speed, stopTimer]
  );

  useEffect(() => {
    if (autoRunRequest && autoRunRequest.id > 0 && autoRunRequest.id !== lastAutoIdRef.current) {
      lastAutoIdRef.current = autoRunRequest.id;
      setAlgo(autoRunRequest.algo);
      handleStart(autoRunRequest.algo);
    }
  }, [autoRunRequest, handleStart]);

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
    const colGrid = styles.getPropertyValue('--canvas-grid').trim() || '#1e2633';
    const colEdge = styles.getPropertyValue('--border-strong').trim() || '#323e50';
    const colAccent = styles.getPropertyValue('--accent').trim() || '#2dd4bf';
    const colAccentInk = styles.getPropertyValue('--accent-ink').trim() || '#042f2e';
    const colActive = styles.getPropertyValue('--canvas-path').trim() || '#f59e0b';
    const colReject = styles.getPropertyValue('--canvas-goal').trim() || '#f43f5e';
    const colNodeBg = styles.getPropertyValue('--bg-elevated').trim() || '#12161e';
    const colText = styles.getPropertyValue('--text').trim() || '#e8ecf2';
    const colMuted = styles.getPropertyValue('--text-muted').trim() || '#98a4b5';

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (canvas.width !== LOGICAL_W * dpr || canvas.height !== LOGICAL_H * dpr) {
      canvas.width = LOGICAL_W * dpr;
      canvas.height = LOGICAL_H * dpr;
    }

    ctx.save();
    ctx.scale(dpr, dpr);
    ctx.fillStyle = colBg;
    ctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);

    // Subtle background grid
    ctx.strokeStyle = colGrid;
    ctx.lineWidth = 0.7;
    for (let x = 28; x < LOGICAL_W; x += 28) {
      ctx.beginPath();
      ctx.moveTo(x + 0.5, 0);
      ctx.lineTo(x + 0.5, LOGICAL_H);
      ctx.stroke();
    }
    for (let y = 28; y < LOGICAL_H; y += 28) {
      ctx.beginPath();
      ctx.moveTo(0, y + 0.5);
      ctx.lineTo(LOGICAL_W, y + 0.5);
      ctx.stroke();
    }

    const mstSet = new Set(step.mstEdges);
    const rejectedSet = new Set(step.rejectedEdges);
    const visitedSet = new Set(step.visitedNodes);

    // Draw edges
    for (const edge of graph.edges) {
      const a = graph.nodes[edge.u];
      const b = graph.nodes[edge.v];
      if (!a || !b) continue;

      const isActive = step.activeEdge === edge.id;
      const inMst = mstSet.has(edge.id);
      const isRejected = rejectedSet.has(edge.id);

      ctx.save();
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);

      if (isActive && isRejected) {
        ctx.strokeStyle = colReject;
        ctx.lineWidth = 2.6;
        ctx.setLineDash([5, 4]);
      } else if (isActive) {
        ctx.strokeStyle = colActive;
        ctx.lineWidth = 3.2;
      } else if (inMst) {
        ctx.strokeStyle = colAccent;
        ctx.lineWidth = 3;
      } else if (isRejected) {
        ctx.strokeStyle = colReject;
        ctx.globalAlpha = 0.45;
        ctx.lineWidth = 1.4;
        ctx.setLineDash([4, 4]);
      } else {
        ctx.strokeStyle = colEdge;
        ctx.lineWidth = 1.4;
      }
      ctx.stroke();
      ctx.restore();

      // Weight pill
      const mx = (a.x + b.x) / 2;
      const my = (a.y + b.y) / 2;
      ctx.fillStyle = colBg;
      ctx.beginPath();
      ctx.roundRect(mx - 10, my - 7.5, 20, 15, 4);
      ctx.fill();
      ctx.strokeStyle = inMst ? colAccent : isRejected ? colReject : colGrid;
      ctx.lineWidth = 0.8;
      ctx.stroke();

      ctx.fillStyle = inMst ? colAccent : isRejected ? colReject : colMuted;
      ctx.font = '600 9.5px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(String(edge.weight), mx, my + 0.5);
    }

    // Draw nodes
    for (const node of graph.nodes) {
      const active = visitedSet.has(node.id);
      ctx.beginPath();
      ctx.arc(node.x, node.y, 13, 0, Math.PI * 2);
      ctx.fillStyle = active ? colAccent : colNodeBg;
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = active ? colAccent : colEdge;
      ctx.stroke();

      ctx.fillStyle = active ? colAccentInk : colText;
      ctx.font = '700 11px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(node.label, node.x, node.y + 0.5);
    }

    ctx.restore();
  }, [graph, step, theme]);

  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (graph.nodes.length >= MAX_NODES) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = Math.round(((e.clientX - rect.left) / rect.width) * LOGICAL_W);
    const y = Math.round(((e.clientY - rect.top) / rect.height) * LOGICAL_H);
    const clampedX = Math.max(20, Math.min(LOGICAL_W - 20, x));
    const clampedY = Math.max(20, Math.min(LOGICAL_H - 20, y));

    if (graph.nodes.some((n) => Math.hypot(n.x - clampedX, n.y - clampedY) < 32)) {
      return;
    }

    const nextNodes: GraphNode[] = [
      ...graph.nodes,
      { id: graph.nodes.length, x: clampedX, y: clampedY, label: nodeLabel(graph.nodes.length) },
    ];
    const nextGraph = { nodes: nextNodes, edges: buildGraphEdges(nextNodes) };
    setGraph(nextGraph);
    resetTrace();
  };

  return (
    <div className="algo-body">
      <div className="algo-toolbar">
        <div className="algo-group" role="group" aria-label="MST-Algorithmus wählen">
          {MST_ORDER.map((id) => (
            <button
              key={id}
              type="button"
              className={`algo-pill ${algo === id ? 'active' : ''}`}
              onClick={() => {
                setAlgo(id);
                resetTrace();
              }}
            >
              {MST_META[id].label}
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
            className="algo-mini-btn"
            onClick={() => setSpeed((prev) => (prev === 1 ? 2 : 1))}
            title="Animationsgeschwindigkeit ändern"
          >
            {speed}×
          </button>
          <button
            type="button"
            className="algo-pill"
            onClick={() => {
              const fresh = generateWeightedGraph(LOGICAL_W, LOGICAL_H, 11);
              setGraph(fresh);
              resetTrace();
            }}
            title="Neuer Zufallsgraph"
            aria-label="Neuer Zufallsgraph"
          >
            <Shuffle size={13} aria-hidden="true" />
          </button>
          <button
            type="button"
            className="algo-pill"
            onClick={resetTrace}
            title="Spannbaum zurücksetzen"
            aria-label="Spannbaum zurücksetzen"
          >
            <RotateCcw size={13} aria-hidden="true" />
          </button>
        </div>
      </div>

      <p className="algo-caption">
        <strong>{MST_META[algo].complexity}</strong> · {MST_META[algo].description}
      </p>

      <div className="algo-canvas-wrap">
        <canvas
          ref={canvasRef}
          className="algo-canvas"
          aria-label="Interaktiver gewichteter Graph für Kruskal und Prim. Klick fügt einen Knoten hinzu."
          onClick={handleCanvasClick}
        />
      </div>

      <p className="algo-step-msg">{step.message}</p>

      <div className="algo-stats">
        <div>
          <span>
            MST-Kanten: <strong>{step.mstEdges.length}/{Math.max(graph.nodes.length - 1, 0)}</strong>
          </span>
          {' · '}
          <span>Gesamtgewicht: <strong>{step.totalWeight > 0 ? step.totalWeight : '–'}</strong></span>
          {' · '}
          <span>Geprüft: <strong>{step.testedCount}</strong></span>
        </div>
        <span className="algo-hint">
          {graph.nodes.length < MAX_NODES
            ? 'Klick ins Canvas fügt Knoten hinzu'
            : `Max. ${MAX_NODES} Knoten`}
        </span>
      </div>
    </div>
  );
}
