const canvas = document.getElementById("c");
const ctx = canvas.getContext("2d");
const N = 180, VIEW = 50, SEP = 18, MAX = 3;
let W, H, mouse = { x: -1e9, y: -1e9 };

function resize() {
  W = canvas.width = canvas.clientWidth;
  H = canvas.height = canvas.clientHeight;
}
addEventListener("resize", resize);
resize();
canvas.addEventListener("pointermove", (e) => {
  const r = canvas.getBoundingClientRect();
  mouse = { x: e.clientX - r.left, y: e.clientY - r.top };
});
canvas.addEventListener("pointerleave", () => (mouse = { x: -1e9, y: -1e9 }));

const boids = Array.from({ length: N }, () => ({
  x: Math.random() * W, y: Math.random() * H,
  vx: Math.random() * 2 - 1, vy: Math.random() * 2 - 1,
}));

function update() {
  for (const b of boids) {
    let cx = 0, cy = 0, ax = 0, ay = 0, sx = 0, sy = 0, n = 0;
    for (const o of boids) {
      if (o === b) continue;
      const dx = o.x - b.x, dy = o.y - b.y, d = Math.hypot(dx, dy);
      if (d > VIEW) continue;
      n++; cx += o.x; cy += o.y; ax += o.vx; ay += o.vy;
      if (d < SEP) { sx -= dx / d; sy -= dy / d; }
    }
    if (n) {
      b.vx += (cx / n - b.x) * 0.0008 + (ax / n - b.vx) * 0.05 + sx * 0.08;
      b.vy += (cy / n - b.y) * 0.0008 + (ay / n - b.vy) * 0.05 + sy * 0.08;
    }
    const mx = b.x - mouse.x, my = b.y - mouse.y, md = Math.hypot(mx, my);
    if (md < 90) { b.vx += (mx / md) * 0.6; b.vy += (my / md) * 0.6; }
    const s = Math.hypot(b.vx, b.vy);
    if (s > MAX) { b.vx = (b.vx / s) * MAX; b.vy = (b.vy / s) * MAX; }
    b.x = (b.x + b.vx + W) % W;
    b.y = (b.y + b.vy + H) % H;
  }
}

function draw() {
  ctx.fillStyle = "rgba(0,0,0,0.25)";
  ctx.fillRect(0, 0, W, H);
  for (const b of boids) {
    const a = Math.atan2(b.vy, b.vx);
    ctx.save();
    ctx.translate(b.x, b.y);
    ctx.rotate(a);
    ctx.fillStyle = Math.hypot(b.vx, b.vy) > MAX * 0.8 ? "#ff5c8a" : "#ffb000";
    ctx.beginPath();
    ctx.moveTo(7, 0); ctx.lineTo(-5, 4); ctx.lineTo(-5, -4);
    ctx.fill();
    ctx.restore();
  }
}

(function loop() { update(); draw(); requestAnimationFrame(loop); })();
