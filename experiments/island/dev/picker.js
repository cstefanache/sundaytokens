// Start screen: choose which mind drives the castaways, download it, report progress.

import { CacheManager } from "@wllama/wllama";
import { MODELS, LlmDecider, PairDecider, hasWebGPU } from "./llm.js";
import { StubDecider } from "./decider.js";

const KEY = "island:model";
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

async function cachedFiles() {
  try {
    const list = await new CacheManager().list();
    return list.map((e) => (e.metadata && e.metadata.originalURL) || e.name || "");
  } catch {
    return [];
  }
}

function remembered() {
  try { return localStorage.getItem(KEY); } catch { return null; }
}
function remember(id) {
  try { localStorage.setItem(KEY, id); } catch { /* private mode */ }
}

// Resolves with a ready decider once the person has picked one and it has loaded.
export function pickDecider(root, preset) {
  return new Promise(async (resolve) => {
    if (preset === "stub") { resolve(new StubDecider()); return; }
    const presetModel = MODELS.find((m) => m.id === preset);

    const cached = await cachedFiles();
    const last = remembered();
    const gpu = hasWebGPU();
    const threads = navigator.hardwareConcurrency || 1;
    const isolated = self.crossOriginIsolated;
    const known = MODELS.some((m) => m.id === last) ? last : null;
    const suggest = known || (gpu || threads >= 8 ? MODELS[1].id : MODELS[0].id);

    const cards = MODELS.map((m) => {
      const parts = m.parts ? Object.values(m.parts) : [m];
      const missing = parts.filter((p) => !cached.some((u) => u.includes(p.file)));
      const isCached = !missing.length;
      const needMB = missing.reduce((a, p) => a + p.sizeMB, 0);
      return `<button class="model ${m.id === suggest ? "suggested" : ""}" data-id="${m.id}">
        <b>${esc(m.name)}</b>
        <span>${isCached ? "downloaded, loads in seconds" : `${needMB} MB download, once`}</span>
        <small>${esc(m.note)}</small>
      </button>`;
    }).join("");

    root.innerHTML = `
      <div class="picker-box">
        <h2>Who thinks for the castaways?</h2>
        <p>Every move is picked by a small language model running <b>in this browser</b>. Nothing is sent to a server.</p>
        <div class="models">${cards}</div>
        <p class="dev">
          ${gpu ? "WebGPU available: the model runs on your graphics chip." : "No WebGPU: the model runs on the CPU (slower)."}
          ${!gpu ? (isolated ? ` Using up to ${threads} threads.` : " Single thread on this page; open it in full screen for more threads.") : ""}
        </p>
        <button class="stub">or run without a model (castaways pick by need)</button>
        <div class="progress" hidden><div class="bar"><i></i></div><span class="msg"></span></div>
        <p class="err" hidden></p>
      </div>`;
    root.hidden = false;

    const progress = root.querySelector(".progress");
    const bar = root.querySelector(".bar i");
    const msg = root.querySelector(".msg");
    const err = root.querySelector(".err");

    const choose = async (id) => {
      if (id === "stub") {
        remember("stub");
        root.hidden = true;
        resolve(new StubDecider());
        return;
      }
      const model = MODELS.find((m) => m.id === id);
      root.querySelectorAll("button").forEach((b) => { b.disabled = true; });
      progress.hidden = false;
      err.hidden = true;
      msg.textContent = `Loading ${model.name}…`;
      const d = model.parts ? new PairDecider(model) : new LlmDecider(model);
      let stage = model.name;
      try {
        await d.load((loaded, total) => {
          const pct = total ? Math.round((loaded / total) * 100) : 0;
          bar.style.width = `${pct}%`;
          msg.textContent = pct >= 100
            ? `Starting ${stage}…`
            : `Downloading ${stage}: ${Math.round(loaded / 1e6)} / ${Math.round(total / 1e6)} MB`;
        }, (name) => { stage = name; msg.textContent = `Loading ${name}…`; });
        remember(id);
        root.hidden = true;
        resolve(d);
      } catch (e) {
        console.error(e);
        err.hidden = false;
        err.textContent = `Could not load ${model.name}: ${e && e.message ? e.message : e}. Try the other model, or run without one.`;
        progress.hidden = true;
        root.querySelectorAll("button").forEach((b) => { b.disabled = false; });
      }
    };

    root.querySelectorAll(".model").forEach((b) => { b.onclick = () => choose(b.dataset.id); });
    root.querySelector(".stub").onclick = () => choose("stub");
    if (presetModel) choose(presetModel.id);
  });
}
