// Island of Small Minds: wires world, engine, decider, renderer and UI together.
// URL options: ?seed=reef-1234&size=128&sims=8&model=stub|qwen3.5-0.8b|qwen3.5-2b

import { CONFIG, applySize } from "./config.js";
import { generateWorld } from "./world.js";
import { Engine } from "./engine.js";
import { Renderer } from "./render.js";
import { UI } from "./ui.js";
import { randomSeed } from "./rng.js";
import { pickDecider } from "./picker.js";

const q = new URLSearchParams(location.search);
let seed = q.get("seed");
if (!seed) {
  seed = randomSeed();
  q.set("seed", seed);
  history.replaceState(null, "", `${location.pathname}?${q}`);
}
const size = parseInt(q.get("size"), 10);
if (size >= 32 && size <= 2048) applySize(size);
const sims = parseInt(q.get("sims"), 10);
if (sims >= 0 && sims <= 200) CONFIG.startSims = sims;

const world = generateWorld(seed, CONFIG.size);
const engine = new Engine(world, null);
engine.paused = true;
const renderer = new Renderer(document.getElementById("view"), document.getElementById("mini"), engine);
const ui = new UI(engine, renderer);
engine.onTick = () => { renderer.overlayDirty = true; };
addEventListener("resize", () => renderer.resize());

// The simulation runs on a timer so the island keeps living in a background tab
// (browsers slow timers there, but don't stop them); drawing runs on animation frames.
let last = performance.now();
setInterval(() => {
  const now = performance.now();
  engine.update(now - last);
  last = now;
}, 50);
function frame(now) {
  renderer.draw(now);
  ui.update(now);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

pickDecider(document.getElementById("picker"), q.get("model")).then((decider) => {
  engine.decider = decider;
  for (let i = 0; i < CONFIG.startSims; i++) engine.addCastaway(null, null, true);
  if (CONFIG.startSims) engine.emit("castaway", `${CONFIG.startSims} castaways washed ashore`, null);
  engine.paused = false;
  ui.syncButtons();
});

// Handy for poking at the simulation from the console.
window.island = { world, engine, renderer, ui, CONFIG };
