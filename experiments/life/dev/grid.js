// Toroidal grid; each cell stores its age (0 = dead).
export function makeGrid(w, h) {
  return { w, h, cells: new Uint16Array(w * h) };
}

export function seed(grid, p = 0.25) {
  for (let i = 0; i < grid.cells.length; i++) grid.cells[i] = Math.random() < p ? 1 : 0;
}

export function step(grid) {
  const { w, h, cells } = grid;
  const next = new Uint16Array(w * h);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      let n = 0;
      for (let dy = -1; dy <= 1; dy++)
        for (let dx = -1; dx <= 1; dx++)
          if ((dx || dy) && cells[((y + dy + h) % h) * w + ((x + dx + w) % w)]) n++;
      const i = y * w + x;
      const age = cells[i];
      next[i] = age ? (n === 2 || n === 3 ? Math.min(age + 1, 999) : 0) : n === 3 ? 1 : 0;
    }
  }
  grid.cells = next;
}
