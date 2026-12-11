// Seeded island generation: terrain, a spring with a stream, a pond, and resource patches.

import { CONFIG } from "./config.js";
import { makeRng, valueNoise, fbm } from "./rng.js";
import { T, TERRAIN_COST, RES } from "./data.js";

const smooth = (a, b, x) => {
  const t = Math.max(0, Math.min(1, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

function quantile(arr, q) {
  const s = Float32Array.from(arr).sort();
  return s[Math.min(s.length - 1, Math.floor(q * s.length))];
}

export function generateWorld(seed, N = CONFIG.size) {
  const rng = makeRng("island:" + seed);
  const hN = valueNoise(rng), mN = valueNoise(rng), wN = valueNoise(rng);
  const H = new Float32Array(N * N), M = new Float32Array(N * N);
  const terrain = new Uint8Array(N * N);
  const sc = 6 / N;
  const edge = Math.max(4, Math.round(N / 64));

  for (let y = 0; y < N; y++) {
    for (let x = 0; x < N; x++) {
      const i = y * N + x;
      const nx = (x / N) * 2 - 1, ny = (y / N) * 2 - 1;
      const warp = (fbm(wN, x * sc * 0.8 + 50, y * sc * 0.8 + 50, 3) - 0.5) * 0.7;
      const d = Math.hypot(nx, ny) + warp;
      const fall = 1 - smooth(0.3, 0.9, d);
      H[i] = fbm(hN, x * sc, y * sc, 5) * 0.6 + fall * 0.8;
      if (x < edge || y < edge || x >= N - edge || y >= N - edge) H[i] = 0;
      M[i] = fbm(mN, x * sc * 1.4 + 100, y * sc * 1.4 + 100, 4);
    }
  }

  // Sea level so that about 40% of the map is land, then keep only the largest landmass.
  const sea = quantile(H, 0.6);
  let top = 0;
  for (let i = 1; i < N * N; i++) if (H[i] > H[top]) top = i;
  const land = new Uint8Array(N * N);
  const queue = new Int32Array(N * N);
  {
    let qh = 0, qt = 0;
    queue[qt++] = top; land[top] = 1;
    while (qh < qt) {
      const i = queue[qh++], x = i % N, y = (i / N) | 0;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nx = x + dx, ny = y + dy;
        if (nx < 0 || ny < 0 || nx >= N || ny >= N) continue;
        const j = ny * N + nx;
        if (!land[j] && H[j] > sea) { land[j] = 1; queue[qt++] = j; }
      }
    }
  }
  // Water reachable from the map edge is sea; enclosed water becomes swamp (lakes).
  const ocean = new Uint8Array(N * N);
  {
    let qh = 0, qt = 0;
    queue[qt++] = 0; ocean[0] = 1;
    while (qh < qt) {
      const i = queue[qh++], x = i % N, y = (i / N) | 0;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nx = x + dx, ny = y + dy;
        if (nx < 0 || ny < 0 || nx >= N || ny >= N) continue;
        const j = ny * N + nx;
        if (!ocean[j] && !land[j]) { ocean[j] = 1; queue[qt++] = j; }
      }
    }
  }
  // Distance from land for the sea, to draw shallows.
  const seaDist = new Uint8Array(N * N).fill(255);
  {
    let qh = 0, qt = 0;
    for (let i = 0; i < N * N; i++) if (!ocean[i]) { seaDist[i] = 0; queue[qt++] = i; }
    while (qh < qt) {
      const i = queue[qh++], x = i % N, y = (i / N) | 0;
      if (seaDist[i] >= 8) continue;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nx = x + dx, ny = y + dy;
        if (nx < 0 || ny < 0 || nx >= N || ny >= N) continue;
        const j = ny * N + nx;
        if (seaDist[j] === 255) { seaDist[j] = seaDist[i] + 1; queue[qt++] = j; }
      }
    }
  }

  const landH = [], landM = [];
  for (let i = 0; i < N * N; i++) if (!ocean[i]) { landH.push(H[i]); landM.push(M[i]); }
  const lq = (q) => quantile(landH, q);
  const beachTop = lq(0.07), rockBottom = lq(0.9), lowland = lq(0.35), springLo = lq(0.72);
  const wetSwamp = quantile(landM, 0.85), wetForest = quantile(landM, 0.5);

  for (let i = 0; i < N * N; i++) {
    if (ocean[i]) { terrain[i] = seaDist[i] <= Math.max(2, Math.round(6 * N / 512)) ? T.SHALLOW : T.DEEP; continue; }
    const h = H[i], m = M[i];
    if (!land[i]) terrain[i] = T.SWAMP;                 // enclosed lake
    else if (h < beachTop) terrain[i] = T.BEACH;
    else if (h > rockBottom) terrain[i] = T.ROCK;
    else if (m > wetSwamp && h < lowland) terrain[i] = T.SWAMP;
    else if (m > wetForest) terrain[i] = T.FOREST;
    else terrain[i] = T.GRASS;
  }

  const at = (x, y) => (x < 0 || y < 0 || x >= N || y >= N ? T.DEEP : terrain[y * N + x]);
  const isSea = (t) => t === T.DEEP || t === T.SHALLOW;
  const disk = (cx, cy, r, t) => {
    for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) {
      if (x * x + y * y <= r * r && !isSea(at(cx + x, cy + y))) terrain[(cy + y) * N + cx + x] = t;
    }
  };

  // Spring high on the island, stream running downhill to the sea.
  const highs = [];
  for (let i = 0; i < N * N; i++) {
    if (!ocean[i] && land[i] && H[i] > springLo && terrain[i] !== T.ROCK) highs.push(i);
  }
  const springI = highs.length ? rng.pick(highs) : top;
  const spring = { x: springI % N, y: (springI / N) | 0 };
  const river = [];
  {
    const seen = new Set();
    let x = spring.x, y = spring.y;
    for (let steps = 0; steps < N * 4; steps++) {
      river.push([x, y]);
      seen.add(y * N + x);
      let best = null, bestH = Infinity;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1]]) {
        const nx = x + dx, ny = y + dy;
        if (nx < 1 || ny < 1 || nx >= N - 1 || ny >= N - 1) continue;
        const j = ny * N + nx;
        if (seen.has(j)) continue;
        const h = H[j] + rng.next() * 0.002;
        if (h < bestH) { bestH = h; best = [nx, ny]; }
      }
      if (!best) break;
      [x, y] = best;
      if (isSea(at(x, y))) break;
    }
    for (const [rx, ry] of river) {
      if (!isSea(at(rx, ry))) terrain[ry * N + rx] = T.FRESH;
      if (N >= 128 && !isSea(at(rx + 1, ry))) terrain[ry * N + rx + 1] = T.FRESH;
    }
    disk(spring.x, spring.y, Math.max(1, Math.round(3 * Math.sqrt(N / 512))), T.FRESH);
  }

  // A pond far from the spring, most of the time.
  let pond = null;
  if (rng.chance(0.75)) {
    const far = highs.filter((i) => Math.hypot((i % N) - spring.x, ((i / N) | 0) - spring.y) > N * 0.3);
    const cands = far.length ? far : [];
    if (cands.length) {
      const i = rng.pick(cands);
      pond = { x: i % N, y: (i / N) | 0 };
      disk(pond.x, pond.y, Math.max(1, Math.round(4 * Math.sqrt(N / 512))), T.FRESH);
    }
  }

  const world = {
    seed, N, height: H, terrain, at, isSea,
    patches: [], fires: [], buildings: [], bodies: [],
    spring, pond, river, beaches: [],
  };

  for (let i = 0; i < N * N; i++) {
    if (terrain[i] === T.BEACH && seaDist[i] === 0) {
      const x = i % N, y = (i / N) | 0;
      if (isSea(at(x + 1, y)) || isSea(at(x - 1, y)) || isSea(at(x, y + 1)) || isSea(at(x, y - 1))) world.beaches.push(i);
    }
  }

  buildPathGrid(world);
  placePatches(world, rng);
  return world;
}

function buildPathGrid(world) {
  const { N, terrain } = world;
  const G = CONFIG.cell, C = Math.ceil(N / G);
  const cost = new Float32Array(C * C);
  for (let cy = 0; cy < C; cy++) {
    for (let cx = 0; cx < C; cx++) {
      let n = 0, sum = 0;
      for (let y = cy * G; y < Math.min(N, cy * G + G); y++) {
        for (let x = cx * G; x < Math.min(N, cx * G + G); x++) {
          const c = TERRAIN_COST[terrain[y * N + x]];
          if (c !== Infinity) { n++; sum += c; }
        }
      }
      cost[cy * C + cx] = n >= (G * G) / 4 ? sum / n : Infinity;
    }
  }
  world.cells = C;
  world.cellCost = cost;
}

function placePatches(world, rng) {
  const { N, at, isSea } = world;
  // Fewer patches on a smaller island, but not in proportion to area (a 64 px island
  // would get almost nothing); spacing shrinks with the map.
  const area = Math.min(1, Math.sqrt((N * N) / (512 * 512)) * 1.2);
  const k = N / 512;
  const sp = (v, min) => Math.max(min, Math.round(v * Math.sqrt(k)));
  const add = (p) => { p.id = world.patches.length; world.patches.push(p); return p; };

  // Water sources: spring, pond, and points along the stream.
  add({ kind: "water", label: "spring", x: world.spring.x, y: world.spring.y, ax: world.spring.x, ay: world.spring.y, r: sp(4, 2), amount: Infinity, max: Infinity, regen: 0, dots: [] });
  if (world.pond) add({ kind: "water", label: "pond", x: world.pond.x, y: world.pond.y, ax: world.pond.x, ay: world.pond.y, r: sp(5, 2), amount: Infinity, max: Infinity, regen: 0, dots: [] });
  const step = Math.max(Math.round(30 * Math.sqrt(k)), Math.round(N / 12));
  for (let i = step; i < world.river.length - 4; i += step) {
    const [x, y] = world.river[i];
    add({ kind: "water", label: "stream", x, y, ax: x, ay: y, r: sp(3, 1), amount: Infinity, max: Infinity, regen: 0, dots: [] });
  }

  const nearSea = (x, y, r) => {
    for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) if (isSea(at(x + dx, y + dy))) return true;
    return false;
  };
  const nearestLand = (x, y, r) => {
    let best = null, bd = Infinity;
    for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
      const t = at(x + dx, y + dy);
      if (!isSea(t) && dx * dx + dy * dy < bd) { bd = dx * dx + dy * dy; best = [x + dx, y + dy]; }
    }
    return best;
  };

  for (const [kind, def] of Object.entries(RES)) {
    if (!def.count) continue;
    const want = def.fixedCount ? def.count : Math.max(1, Math.round(def.count * area));
    let placed = 0;
    for (let tries = 0; tries < 6000 && placed < want; tries++) {
      const x = rng.int(3, N - 4), y = rng.int(3, N - 4);
      if (!def.biomes.includes(at(x, y))) continue;
      if (def.nearSea && !nearSea(x, y, sp(4, 2))) continue;
      let ax = x, ay = y;
      if (isSea(at(x, y))) {
        const l = nearestLand(x, y, sp(6, 3));
        if (!l) continue;
        [ax, ay] = l;
      }
      const tooClose = world.patches.some((p) => {
        const d = Math.hypot(p.x - x, p.y - y);
        return d < sp(8, 3) || (p.kind === kind && d < (def.fixedCount ? N * 0.25 : sp(28, 8)));
      });
      if (tooClose) continue;
      const r = Math.max(1, Math.round(rng.int(3, 5) * Math.sqrt(k)));
      const dots = [];
      for (let t = 0; t < 40 && dots.length < Math.min(def.max, 12); t++) {
        const dx = rng.int(-r, r), dy = rng.int(-r, r);
        if (dx * dx + dy * dy > r * r) continue;
        const t = at(x + dx, y + dy);
        if (def.biomes.includes(t) || (!isSea(t) && t !== T.FRESH && !def.biomes.includes(T.SHALLOW))) dots.push([x + dx, y + dy]);
      }
      if (!dots.length) dots.push([x, y]);
      const p = add({
        kind, label: def.label, item: def.item, x, y, ax, ay, r,
        amount: def.max, max: def.max, regen: def.regen ? def.max / def.regen : 0, dots,
      });
      if (kind === "mushrooms" && rng.chance(0.4)) {
        p.poisonous = true;
        p.item = "toadstools";
      }
      placed++;
    }
  }
}

// --- queries ---------------------------------------------------------------

export function nearTerrain(world, x, y, r, test) {
  x = Math.round(x); y = Math.round(y);
  for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) if (test(world.at(x + dx, y + dy))) return true;
  return false;
}
export const nearFresh = (world, x, y, r = 3) => nearTerrain(world, x, y, r, (t) => t === T.FRESH);
export const nearSea = (world, x, y, r = 3) => nearTerrain(world, x, y, r, (t) => t === T.DEEP || t === T.SHALLOW);

const DIRS = ["east", "south-east", "south", "south-west", "west", "north-west", "north", "north-east"];
export function dirName(dx, dy) {
  const a = Math.atan2(dy, dx);
  return DIRS[(Math.round(a / (Math.PI / 4)) + 8) % 8];
}

export function isPassable(world, x, y) {
  return TERRAIN_COST[world.at(Math.round(x), Math.round(y))] !== Infinity;
}
