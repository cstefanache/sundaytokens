// Dijkstra over a coarse grid. One search per menu gives the walking cost to every place.

import { CONFIG } from "./config.js";

class Heap {
  constructor() { this.k = []; this.v = []; }
  get size() { return this.k.length; }
  push(key, val) {
    const k = this.k, v = this.v;
    let i = k.length;
    k.push(key); v.push(val);
    while (i > 0) {
      const p = (i - 1) >> 1;
      if (k[p] <= key) break;
      k[i] = k[p]; v[i] = v[p]; i = p;
    }
    k[i] = key; v[i] = val;
  }
  pop() {
    const k = this.k, v = this.v;
    const topK = k[0], topV = v[0];
    const lk = k.pop(), lv = v.pop();
    if (k.length) {
      let i = 0;
      const n = k.length;
      for (;;) {
        let c = 2 * i + 1;
        if (c >= n) break;
        if (c + 1 < n && k[c + 1] < k[c]) c++;
        if (k[c] >= lk) break;
        k[i] = k[c]; v[i] = v[c]; i = c;
      }
      k[i] = lk; v[i] = lv;
    }
    return [topK, topV];
  }
}

export function nearestPassableCell(world, cx, cy) {
  const C = world.cells, cost = world.cellCost;
  for (let r = 0; r <= 3; r++) {
    for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
      if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue;
      const x = cx + dx, y = cy + dy;
      if (x < 0 || y < 0 || x >= C || y >= C) continue;
      if (cost[y * C + x] !== Infinity) return y * C + x;
    }
  }
  return -1;
}

const NB = [[1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1], [1, 1, Math.SQRT2], [-1, 1, Math.SQRT2], [1, -1, Math.SQRT2], [-1, -1, Math.SQRT2]];

// Returns a field with walking distance (terrain-weighted pixels) from (sx, sy) to every cell within maxCost.
export function dijkstra(world, sx, sy, maxCost) {
  const C = world.cells, G = CONFIG.cell, cost = world.cellCost;
  const dist = new Float64Array(C * C).fill(Infinity);
  const prev = new Int32Array(C * C).fill(-1);
  const start = nearestPassableCell(world, Math.floor(sx / G), Math.floor(sy / G));
  const field = { dist, prev, start, sx, sy, world };
  if (start < 0) return field;
  dist[start] = 0;
  const heap = new Heap();
  heap.push(0, start);
  while (heap.size) {
    const [d, c] = heap.pop();
    if (d > dist[c]) continue;
    if (d > maxCost) break;
    const cx = c % C, cy = (c / C) | 0;
    for (const [dx, dy, m] of NB) {
      const nx = cx + dx, ny = cy + dy;
      if (nx < 0 || ny < 0 || nx >= C || ny >= C) continue;
      const n = ny * C + nx;
      const nc = cost[n];
      if (nc === Infinity) continue;
      if (dx && dy && (cost[cy * C + nx] === Infinity || cost[ny * C + cx] === Infinity)) continue;
      const nd = d + m * G * (nc + cost[c]) * 0.5;
      if (nd < dist[n]) { dist[n] = nd; prev[n] = c; heap.push(nd, n); }
    }
  }
  return field;
}

// Path from the field's start to (tx, ty): { points: [[x,y]...], dist, cost } or null.
export function pathTo(field, tx, ty) {
  const { world } = field;
  const C = world.cells, G = CONFIG.cell;
  const target = nearestPassableCell(world, Math.floor(tx / G), Math.floor(ty / G));
  if (target < 0 || field.dist[target] === Infinity) return null;
  const cells = [];
  for (let c = target; c >= 0; c = field.prev[c]) {
    cells.push(c);
    if (c === field.start) break;
  }
  cells.reverse();
  const points = [[field.sx, field.sy]];
  const dists = [0];
  for (let i = 1; i < cells.length; i++) {
    const c = cells[i];
    points.push([(c % C) * G + G / 2, ((c / C) | 0) * G + G / 2]);
    dists.push(field.dist[c]);
  }
  const d = field.dist[target];
  points.push([tx, ty]);
  dists.push(d);
  return { points, dists, dist: d, cost: Math.max(1, Math.ceil(d / CONFIG.pxPerPoint)) };
}

// Cuts a path to what `points` action points can walk. Returns { points, cost } or null.
export function truncatePath(path, budget) {
  const limit = budget * CONFIG.pxPerPoint;
  let i = 0;
  while (i + 1 < path.points.length && path.dists[i + 1] <= limit) i++;
  if (i === 0) return null;
  const pts = path.points.slice(0, i + 1);
  return { points: pts, end: pts[pts.length - 1], cost: Math.max(1, Math.ceil(path.dists[i] / CONFIG.pxPerPoint)) };
}

// Position along a polyline at fraction f (0..1).
export function alongPath(points, f) {
  if (points.length === 1) return points[0];
  let total = 0;
  const seg = [];
  for (let i = 1; i < points.length; i++) {
    const l = Math.hypot(points[i][0] - points[i - 1][0], points[i][1] - points[i - 1][1]);
    seg.push(l);
    total += l;
  }
  let want = total * Math.max(0, Math.min(1, f));
  for (let i = 0; i < seg.length; i++) {
    if (want <= seg[i] || i === seg.length - 1) {
      const t = seg[i] ? Math.min(1, want / seg[i]) : 1;
      const a = points[i], b = points[i + 1];
      return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
    }
    want -= seg[i];
  }
  return points[points.length - 1];
}
