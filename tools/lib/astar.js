// Octile A* over a boolean blocked grid, for the trail benchmark.
export function astarLength(w, h, blocked, sx, sy, gx, gy) {
  const start = (sy | 0) * w + (sx | 0);
  const goal = (gy | 0) * w + (gx | 0);
  const g = new Float64Array(w * h).fill(Infinity);
  const closed = new Uint8Array(w * h);
  const heap = [];
  const push = (f, i) => {
    heap.push([f, i]);
    let k = heap.length - 1;
    while (k > 0) {
      const up = (k - 1) >> 1;
      if (heap[up][0] <= heap[k][0]) break;
      [heap[up], heap[k]] = [heap[k], heap[up]];
      k = up;
    }
  };
  const pop = () => {
    const top = heap[0];
    const last = heap.pop();
    if (heap.length) {
      heap[0] = last;
      let k = 0;
      for (;;) {
        const l = 2 * k + 1;
        const r = l + 1;
        let m = k;
        if (l < heap.length && heap[l][0] < heap[m][0]) m = l;
        if (r < heap.length && heap[r][0] < heap[m][0]) m = r;
        if (m === k) break;
        [heap[m], heap[k]] = [heap[k], heap[m]];
        k = m;
      }
    }
    return top;
  };
  const heur = (i) => {
    const dx = Math.abs((i % w) - (goal % w));
    const dy = Math.abs(Math.floor(i / w) - Math.floor(goal / w));
    return Math.max(dx, dy) + (Math.SQRT2 - 1) * Math.min(dx, dy);
  };
  g[start] = 0;
  push(heur(start), start);
  const NB = [
    [1, 0, 1],
    [-1, 0, 1],
    [0, 1, 1],
    [0, -1, 1],
    [1, 1, Math.SQRT2],
    [1, -1, Math.SQRT2],
    [-1, 1, Math.SQRT2],
    [-1, -1, Math.SQRT2],
  ];
  while (heap.length) {
    const [, i] = pop();
    if (closed[i]) continue;
    closed[i] = 1;
    if (i === goal) return g[i];
    const x = i % w;
    const y = Math.floor(i / w);
    for (const [dx, dy, c] of NB) {
      const nx = x + dx;
      const ny = y + dy;
      if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue;
      const n = ny * w + nx;
      if (blocked(n)) continue;
      if (dx && dy && (blocked(y * w + nx) || blocked(ny * w + x))) continue;
      const t = g[i] + c;
      if (t < g[n]) {
        g[n] = t;
        push(t + heur(n), n);
      }
    }
  }
  return Infinity;
}
