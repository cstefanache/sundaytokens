import { makeGrid, seed, step } from "./grid.js";

const CELL = 8;
const canvas = document.getElementById("c");
const ctx = canvas.getContext("2d");
let grid;

function resize() {
  canvas.width = canvas.clientWidth;
  canvas.height = canvas.clientHeight;
  grid = makeGrid(Math.ceil(canvas.width / CELL), Math.ceil(canvas.height / CELL));
  seed(grid);
}
addEventListener("resize", resize);
resize();

let drawing = false;
function paint(e) {
  const r = canvas.getBoundingClientRect();
  const x = Math.floor((e.clientX - r.left) / CELL);
  const y = Math.floor((e.clientY - r.top) / CELL);
  for (let dy = -1; dy <= 1; dy++)
    for (let dx = -1; dx <= 1; dx++) {
      const gx = x + dx, gy = y + dy;
      if (gx >= 0 && gy >= 0 && gx < grid.w && gy < grid.h && Math.random() < 0.6) grid.cells[gy * grid.w + gx] = 1;
    }
}
canvas.addEventListener("pointerdown", (e) => { drawing = true; paint(e); });
addEventListener("pointerup", () => (drawing = false));
canvas.addEventListener("pointermove", (e) => drawing && paint(e));

let last = 0;
function frame(t) {
  if (t - last > 70) {
    step(grid);
    last = t;
  }
  ctx.fillStyle = "rgba(0,0,0,0.35)";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  for (let i = 0; i < grid.cells.length; i++) {
    const age = grid.cells[i];
    if (!age) continue;
    ctx.fillStyle = age < 4 ? "#7cff6b" : age < 20 ? "#ffd04d" : "#ffb000";
    ctx.fillRect((i % grid.w) * CELL, Math.floor(i / grid.w) * CELL, CELL - 1, CELL - 1);
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
