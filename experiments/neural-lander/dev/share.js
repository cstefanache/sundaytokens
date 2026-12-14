// Sharing a network with other players: its settings, its landing courses and its weights
// (and the prompts, when they were rewritten), as a .json file or as a link. A link carries
// the same JSON, deflated and base64url-encoded, after #share= (a hash never reaches a server).

import { Net, parseHidden } from "./net.js";

export const SHARE_V = 1;

// The settings a shared file may set, cleaned the same way as the Settings dialog.
export function cleanCfg(c = {}) {
  const int = (v, lo, hi, d) => { const n = Math.round(Number(v)); return Number.isFinite(n) ? Math.max(lo, Math.min(hi, n)) : d; };
  const hidden = parseHidden(Array.isArray(c.hidden) ? c.hidden.join(",") : c.hidden || "");
  if (!hidden) return null;
  return {
    hidden,
    perRound: int(c.perRound, 1, 10, 5),
    maxEdits: int(c.maxEdits, 1, 12, 4),
    maxStep: c.maxStep == null ? 0.5 : Math.max(0, Math.min(8, Number(c.maxStep) || 0)),
    v: 2,
    revert: c.revert !== false,
    vary: c.vary === true,
  };
}

// -> the object written to a file or a link.
export function makeShare({ cfg, levels, net, avg, landed, n, round, editor, prompts }) {
  return {
    app: "neural-lander", v: SHARE_V, saved: new Date().toISOString(),
    cfg, levels, net, score: avg == null ? undefined : { avg: Math.round(avg * 10) / 10, landed, n, round, editor },
    ...(prompts ? { prompts } : {}),
  };
}

// Checks a shared object and returns { cfg, levels, net, prompts, score }, or throws with a
// sentence a player can read.
export function readShare(o) {
  if (!o || o.app !== "neural-lander" || !o.net) throw new Error("This isn't a Neural Lander file.");
  const cfg = cleanCfg(o.cfg);
  if (!cfg) throw new Error("Its network shape isn't one this page can build.");
  let net;
  try { net = Net.fromJSON(o.net); } catch { throw new Error("Its weights don't fit its network shape."); }
  if (net.hidden.join() !== cfg.hidden.join()) throw new Error("Its weights don't fit its network shape.");
  if (net.all().some((r) => !Number.isFinite(net.get(r)))) throw new Error("Some of its weights aren't numbers.");
  const levels = Number.isFinite(Number(o.levels)) ? Number(o.levels) : null;
  const prompts = o.prompts && typeof o.prompts.system === "string" && typeof o.prompts.round === "string"
    ? { system: o.prompts.system, round: o.prompts.round } : null;
  return { cfg, levels, net: net.toJSON(), prompts, score: o.score || null };
}

const b64url = (bytes) => {
  let s = "";
  for (let i = 0; i < bytes.length; i++) s += String.fromCharCode(bytes[i]);
  return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
};
const unb64url = (t) => Uint8Array.from(atob(t.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0));

async function pipe(bytes, stream) {
  return new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(stream)).arrayBuffer());
}

export async function shareLink(obj, base) {
  const json = new TextEncoder().encode(JSON.stringify(obj));
  const packed = typeof CompressionStream === "function" ? `z${b64url(await pipe(json, new CompressionStream("deflate-raw")))}` : `j${b64url(json)}`;
  return `${base}#share=${packed}`;
}

export async function fromLink(hash) {
  const m = /^#share=([zj])([A-Za-z0-9_-]+)$/.exec(hash);
  if (!m) throw new Error("The link is cut off or broken.");
  let bytes = unb64url(m[2]);
  if (m[1] === "z") bytes = await pipe(bytes, new DecompressionStream("deflate-raw"));
  return JSON.parse(new TextDecoder().decode(bytes));
}
