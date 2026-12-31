export type SortAlgoKind =
  | 'quick'
  | 'merge'
  | 'heap'
  | 'insertion'
  | 'bubble'
  | 'selection';

export type SortPreset = 'random' | 'nearly' | 'reversed';

export interface SortStep {
  values: number[];
  active: number[];
  pivot?: number;
  sorted: number[];
  comparisons: number;
  writes: number;
}

export const SORT_ORDER: SortAlgoKind[] = [
  'quick',
  'merge',
  'heap',
  'insertion',
  'bubble',
  'selection',
];

export const SORT_META: Record<
  SortAlgoKind,
  { label: string; complexity: string; description: string }
> = {
  quick: {
    label: 'Quick',
    complexity: 'Ø O(n log n)',
    description: 'Quicksort (Lomuto-Partition) · teilt rekursiv am Pivot-Element',
  },
  merge: {
    label: 'Merge',
    complexity: 'O(n log n)',
    description: 'Mergesort (Top-Down) · stabil, garantiert O(n log n) im Worst Case',
  },
  heap: {
    label: 'Heap',
    complexity: 'O(n log n)',
    description: 'Heapsort (Max-Heap in-place) · kein zusätzliches Feld nötig',
  },
  insertion: {
    label: 'Insertion',
    complexity: 'O(n²) / O(n)',
    description: 'Insertion Sort · sehr schnell auf fast sortierten Daten',
  },
  bubble: {
    label: 'Bubble',
    complexity: 'O(n²)',
    description: 'Bubble Sort mit Early-Exit · tauscht benachbarte Inversionen',
  },
  selection: {
    label: 'Selection',
    complexity: 'O(n²)',
    description: 'Selection Sort · minimales Schreiben (höchstens n−1 Tauschvorgänge)',
  },
};

export function generateSortArray(
  size = 32,
  preset: SortPreset = 'random'
): number[] {
  const arr = Array.from({ length: size }, (_, i) => i + 1);

  if (preset === 'reversed') {
    return arr.reverse();
  }

  if (preset === 'nearly') {
    const swaps = Math.max(3, Math.round(size / 6));
    for (let s = 0; s < swaps; s++) {
      const i = Math.floor(Math.random() * (size - 2));
      const j = i + 1 + Math.floor(Math.random() * 2);
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }

  // Fisher-Yates shuffle
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function recordSortSteps(algo: SortAlgoKind, initial: number[]): SortStep[] {
  const a = [...initial];
  const n = a.length;
  const steps: SortStep[] = [];
  const sortedSet = new Set<number>();
  let comparisons = 0;
  let writes = 0;

  const push = (active: number[], pivot?: number) => {
    steps.push({
      values: [...a],
      active,
      pivot,
      sorted: Array.from(sortedSet),
      comparisons,
      writes,
    });
  };

  if (algo === 'bubble') {
    for (let i = 0; i < n; i++) {
      let swapped = false;
      for (let j = 0; j < n - i - 1; j++) {
        comparisons++;
        push([j, j + 1]);
        if (a[j] > a[j + 1]) {
          [a[j], a[j + 1]] = [a[j + 1], a[j]];
          writes += 2;
          swapped = true;
          push([j, j + 1]);
        }
      }
      sortedSet.add(n - i - 1);
      if (!swapped) {
        for (let k = 0; k < n - i - 1; k++) sortedSet.add(k);
        break;
      }
    }
  } else if (algo === 'selection') {
    for (let i = 0; i < n; i++) {
      let minIdx = i;
      for (let j = i + 1; j < n; j++) {
        comparisons++;
        push([j, minIdx], minIdx);
        if (a[j] < a[minIdx]) {
          minIdx = j;
        }
      }
      if (minIdx !== i) {
        [a[i], a[minIdx]] = [a[minIdx], a[i]];
        writes += 2;
        push([i, minIdx]);
      }
      sortedSet.add(i);
    }
  } else if (algo === 'insertion') {
    sortedSet.add(0);
    for (let i = 1; i < n; i++) {
      const key = a[i];
      let j = i - 1;
      push([i], i);
      while (j >= 0) {
        comparisons++;
        push([j, j + 1]);
        if (a[j] > key) {
          a[j + 1] = a[j];
          writes++;
          j--;
        } else {
          break;
        }
      }
      a[j + 1] = key;
      writes++;
      sortedSet.add(i);
      push([j + 1]);
    }
  } else if (algo === 'quick') {
    const partition = (lo: number, hi: number): number => {
      const pivotVal = a[hi];
      let i = lo;
      for (let j = lo; j < hi; j++) {
        comparisons++;
        push([i, j], hi);
        if (a[j] < pivotVal) {
          if (i !== j) {
            [a[i], a[j]] = [a[j], a[i]];
            writes += 2;
            push([i, j], hi);
          }
          i++;
        }
      }
      if (i !== hi) {
        [a[i], a[hi]] = [a[hi], a[i]];
        writes += 2;
      }
      sortedSet.add(i);
      push([i], i);
      return i;
    };

    const qsort = (lo: number, hi: number) => {
      if (lo > hi) return;
      if (lo === hi) {
        sortedSet.add(lo);
        push([lo]);
        return;
      }
      const p = partition(lo, hi);
      qsort(lo, p - 1);
      qsort(p + 1, hi);
    };

    qsort(0, n - 1);
  } else if (algo === 'merge') {
    const aux = new Array<number>(n);

    const merge = (lo: number, mid: number, hi: number) => {
      for (let k = lo; k <= hi; k++) aux[k] = a[k];
      let i = lo;
      let j = mid + 1;
      for (let k = lo; k <= hi; k++) {
        if (i > mid) {
          a[k] = aux[j++];
          writes++;
          push([k]);
        } else if (j > hi) {
          a[k] = aux[i++];
          writes++;
          push([k]);
        } else {
          comparisons++;
          push([i, j], k);
          if (aux[i] <= aux[j]) {
            a[k] = aux[i++];
          } else {
            a[k] = aux[j++];
          }
          writes++;
          push([k]);
        }
      }
      if (lo === 0 && hi === n - 1) {
        for (let k = 0; k < n; k++) sortedSet.add(k);
      }
    };

    const msort = (lo: number, hi: number) => {
      if (lo >= hi) return;
      const mid = Math.floor((lo + hi) / 2);
      msort(lo, mid);
      msort(mid + 1, hi);
      merge(lo, mid, hi);
    };

    msort(0, n - 1);
  } else if (algo === 'heap') {
    const siftDown = (size: number, root: number) => {
      let cur = root;
      while (true) {
        const left = 2 * cur + 1;
        const right = 2 * cur + 2;
        let largest = cur;

        if (left < size) {
          comparisons++;
          push([cur, left], cur);
          if (a[left] > a[largest]) largest = left;
        }
        if (right < size) {
          comparisons++;
          push([largest, right], cur);
          if (a[right] > a[largest]) largest = right;
        }

        if (largest === cur) break;
        [a[cur], a[largest]] = [a[largest], a[cur]];
        writes += 2;
        push([cur, largest]);
        cur = largest;
      }
    };

    for (let i = Math.floor(n / 2) - 1; i >= 0; i--) {
      siftDown(n, i);
    }

    for (let end = n - 1; end > 0; end--) {
      [a[0], a[end]] = [a[end], a[0]];
      writes += 2;
      sortedSet.add(end);
      push([0, end]);
      siftDown(end, 0);
    }
    sortedSet.add(0);
  }

  for (let i = 0; i < n; i++) sortedSet.add(i);
  push([]);
  return steps;
}
