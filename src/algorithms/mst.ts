export type MstAlgoKind = 'kruskal' | 'prim';

export interface GraphNode {
  id: number;
  x: number;
  y: number;
  label: string;
}

export interface GraphEdge {
  id: string;
  u: number;
  v: number;
  weight: number;
}

export interface MstStep {
  mstEdges: string[];
  rejectedEdges: string[];
  activeEdge: string | null;
  visitedNodes: number[];
  totalWeight: number;
  testedCount: number;
  message: string;
}

export const MST_ORDER: MstAlgoKind[] = ['kruskal', 'prim'];

export const MST_META: Record<
  MstAlgoKind,
  { label: string; complexity: string; description: string }
> = {
  kruskal: {
    label: 'Kruskal',
    complexity: 'O(E log E)',
    description: 'Sortiert alle Kanten nach Gewicht und prüft Zyklen per Union-Find',
  },
  prim: {
    label: 'Prim',
    complexity: 'O(E log V)',
    description: 'Wächst von Knoten A aus über die jeweils leichteste Schnittkante',
  },
};

const LABELS = 'ABCDEFGHIJKLMNOP';

export function nodeLabel(id: number): string {
  return LABELS[id] ?? `N${id}`;
}

export function edgeId(u: number, v: number): string {
  return u < v ? `${u}-${v}` : `${v}-${u}`;
}

class UnionFind {
  private parent: number[];
  private rank: number[];

  constructor(n: number) {
    this.parent = Array.from({ length: n }, (_, i) => i);
    this.rank = new Array<number>(n).fill(0);
  }

  find(x: number): number {
    if (this.parent[x] !== x) {
      this.parent[x] = this.find(this.parent[x]);
    }
    return this.parent[x];
  }

  union(a: number, b: number): boolean {
    const ra = this.find(a);
    const rb = this.find(b);
    if (ra === rb) return false;
    if (this.rank[ra] < this.rank[rb]) {
      this.parent[ra] = rb;
    } else if (this.rank[ra] > this.rank[rb]) {
      this.parent[rb] = ra;
    } else {
      this.parent[rb] = ra;
      this.rank[ra]++;
    }
    return true;
  }
}

function edgeWeight(a: GraphNode, b: GraphNode): number {
  const dist = Math.hypot(a.x - b.x, a.y - b.y);
  return Math.max(1, Math.round(dist / 10));
}

export function buildGraphEdges(nodes: GraphNode[]): GraphEdge[] {
  const edgeMap = new Map<string, GraphEdge>();
  const addEdge = (u: number, v: number) => {
    if (u === v) return;
    const id = edgeId(u, v);
    if (!edgeMap.has(id)) {
      edgeMap.set(id, { id, u: Math.min(u, v), v: Math.max(u, v), weight: edgeWeight(nodes[u], nodes[v]) });
    }
  };

  for (let i = 0; i < nodes.length; i++) {
    const nearest = nodes
      .map((other, j) => ({ j, dist: Math.hypot(nodes[i].x - other.x, nodes[i].y - other.y) }))
      .filter((entry) => entry.j !== i)
      .sort((a, b) => a.dist - b.dist)
      .slice(0, 3);
    for (const entry of nearest) {
      addEdge(i, entry.j);
    }
  }

  // Ensure connectivity across all components
  const uf = new UnionFind(nodes.length);
  for (const e of edgeMap.values()) {
    uf.union(e.u, e.v);
  }
  const allPairs: { u: number; v: number; dist: number }[] = [];
  for (let i = 0; i < nodes.length; i++) {
    for (let j = i + 1; j < nodes.length; j++) {
      allPairs.push({
        u: i,
        v: j,
        dist: Math.hypot(nodes[i].x - nodes[j].x, nodes[i].y - nodes[j].y),
      });
    }
  }
  allPairs.sort((a, b) => a.dist - b.dist);
  for (const pair of allPairs) {
    if (uf.union(pair.u, pair.v)) {
      addEdge(pair.u, pair.v);
    }
  }

  return Array.from(edgeMap.values());
}

export function generateWeightedGraph(
  width: number,
  height: number,
  count = 11
): { nodes: GraphNode[]; edges: GraphEdge[] } {
  const padX = 42;
  const padY = 30;
  const minDist = 72;
  const nodes: GraphNode[] = [];

  for (let i = 0; i < count; i++) {
    let best: { x: number; y: number } | null = null;
    for (let attempt = 0; attempt < 80; attempt++) {
      const x = padX + Math.random() * (width - padX * 2);
      const y = padY + Math.random() * (height - padY * 2);
      const farEnough = nodes.every((n) => Math.hypot(n.x - x, n.y - y) >= minDist);
      if (farEnough) {
        best = { x, y };
        break;
      }
      if (!best) best = { x, y };
    }
    const chosen = best!;
    nodes.push({ id: i, x: Math.round(chosen.x), y: Math.round(chosen.y), label: nodeLabel(i) });
  }

  return { nodes, edges: buildGraphEdges(nodes) };
}

export function runMstSteps(
  algo: MstAlgoKind,
  nodes: GraphNode[],
  edges: GraphEdge[]
): MstStep[] {
  const steps: MstStep[] = [];
  if (nodes.length === 0) return steps;

  const mstEdges: string[] = [];
  const rejectedEdges: string[] = [];
  const visitedSet = new Set<number>();
  let totalWeight = 0;
  let testedCount = 0;

  if (algo === 'kruskal') {
    const sorted = [...edges].sort((a, b) => a.weight - b.weight);
    const uf = new UnionFind(nodes.length);

    steps.push({
      mstEdges: [],
      rejectedEdges: [],
      activeEdge: null,
      visitedNodes: [],
      totalWeight: 0,
      testedCount: 0,
      message: `${sorted.length} Kanten aufsteigend nach Gewicht sortiert`,
    });

    for (const e of sorted) {
      testedCount++;
      const labelU = nodes[e.u]?.label ?? String(e.u);
      const labelV = nodes[e.v]?.label ?? String(e.v);

      if (uf.union(e.u, e.v)) {
        mstEdges.push(e.id);
        visitedSet.add(e.u);
        visitedSet.add(e.v);
        totalWeight += e.weight;
        steps.push({
          mstEdges: [...mstEdges],
          rejectedEdges: [...rejectedEdges],
          activeEdge: e.id,
          visitedNodes: Array.from(visitedSet),
          totalWeight,
          testedCount,
          message: `Kante ${labelU}–${labelV} (${e.weight}) übernommen`,
        });
      } else {
        rejectedEdges.push(e.id);
        steps.push({
          mstEdges: [...mstEdges],
          rejectedEdges: [...rejectedEdges],
          activeEdge: e.id,
          visitedNodes: Array.from(visitedSet),
          totalWeight,
          testedCount,
          message: `Kante ${labelU}–${labelV} (${e.weight}) → Zyklus verworfen (Union-Find)`,
        });
      }

      if (mstEdges.length === nodes.length - 1) break;
    }

    steps.push({
      mstEdges: [...mstEdges],
      rejectedEdges: [...rejectedEdges],
      activeEdge: null,
      visitedNodes: Array.from(visitedSet),
      totalWeight,
      testedCount,
      message: `Minimaler Spannbaum fertig: ${mstEdges.length} Kanten, Gesamtgewicht ${totalWeight}`,
    });
    return steps;
  }

  // Prim starting at node 0
  visitedSet.add(0);
  steps.push({
    mstEdges: [],
    rejectedEdges: [],
    activeEdge: null,
    visitedNodes: [0],
    totalWeight: 0,
    testedCount: 0,
    message: `Start bei Knoten ${nodes[0].label}`,
  });

  while (visitedSet.size < nodes.length) {
    let bestEdge: GraphEdge | null = null;
    for (const e of edges) {
      const inU = visitedSet.has(e.u);
      const inV = visitedSet.has(e.v);
      if (inU !== inV) {
        testedCount++;
        if (!bestEdge || e.weight < bestEdge.weight) {
          bestEdge = e;
        }
      }
    }

    if (!bestEdge) break;
    mstEdges.push(bestEdge.id);
    visitedSet.add(bestEdge.u);
    visitedSet.add(bestEdge.v);
    totalWeight += bestEdge.weight;
    const labelU = nodes[bestEdge.u]?.label ?? String(bestEdge.u);
    const labelV = nodes[bestEdge.v]?.label ?? String(bestEdge.v);

    steps.push({
      mstEdges: [...mstEdges],
      rejectedEdges: [],
      activeEdge: bestEdge.id,
      visitedNodes: Array.from(visitedSet),
      totalWeight,
      testedCount,
      message: `Leichteste Schnittkante ${labelU}–${labelV} (${bestEdge.weight}) ergänzt`,
    });
  }

  steps.push({
    mstEdges: [...mstEdges],
    rejectedEdges: [],
    activeEdge: null,
    visitedNodes: Array.from(visitedSet),
    totalWeight,
    testedCount,
    message: `Minimaler Spannbaum fertig: ${mstEdges.length} Kanten, Gesamtgewicht ${totalWeight}`,
  });
  return steps;
}
