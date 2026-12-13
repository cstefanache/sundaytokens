// Shared in-browser LLM models for every experiment.
//
// Browsers store downloaded models per site (OPFS on sundaytokens.com), keyed by the file's
// URL, so a model downloaded by one experiment loads in seconds in any other, as long as
// both ask for exactly the same file through the same wllama version. Import from here
// instead of naming repos and files in an experiment:
//
//   import { QWEN35_08B, loadModel, isCached } from "../../../shared/llm.js";
//   const wllama = await loadModel(QWEN35_08B, { n_ctx: 4096 }, (loaded, total) => ...);
//
// Keep it that way:
// - Add new models to MODELS; never change the repo or file of an existing one, or
//   everyone downloads it again. Use a new entry instead.
// - wllama is pinned in the root package.json (exact version). A dev/index.html import
//   map that loads it from a CDN must use that same version.
// - This folder is not published on its own; the experiment build bundles it in.

import { Wllama, CacheManager, LoggerWithoutDebug } from "@wllama/wllama";
import WasmFromCDN from "@wllama/wllama/esm/wasm-from-cdn.js";

export const QWEN35_08B = {
  id: "qwen3.5-0.8b",
  name: "Qwen3.5 0.8B",
  repo: "unsloth/Qwen3.5-0.8B-GGUF",
  file: "Qwen3.5-0.8B-Q4_K_M.gguf",
  sizeMB: 533,
};

export const QWEN35_2B = {
  id: "qwen3.5-2b",
  name: "Qwen3.5 2B",
  repo: "unsloth/Qwen3.5-2B-GGUF",
  file: "Qwen3.5-2B-Q4_K_M.gguf",
  sizeMB: 1281,
};

export const MODELS = [QWEN35_08B, QWEN35_2B];

export function hasWebGPU() {
  return typeof navigator !== "undefined" && !!navigator.gpu;
}

// URLs of every model file already downloaded on this site.
export async function cachedFiles() {
  try {
    const list = await new CacheManager().list();
    return list.map((e) => (e.metadata && e.metadata.originalURL) || e.name || "");
  } catch {
    return [];
  }
}

export async function isCached(model, files) {
  return (files || (await cachedFiles())).some((u) => u.includes(model.file));
}

// Asks the browser not to evict the site's storage when disk runs low. Best effort:
// some browsers grant it silently, some decide by engagement, none prompt for it here.
let persistAsked = false;
export async function keepModels() {
  if (persistAsked) return;
  persistAsked = true;
  try {
    if (navigator.storage && navigator.storage.persist && !(await navigator.storage.persisted())) {
      await navigator.storage.persist();
    }
  } catch { /* not supported */ }
}

// Downloads (once per site) and loads a model. params go to wllama's loadModel
// (n_ctx, n_parallel, ...). onProgress(loaded, total) reports the download.
export async function loadModel(model, params = {}, onProgress) {
  keepModels();
  const wllama = new Wllama(WasmFromCDN, { logger: LoggerWithoutDebug, parallelDownloads: 3 });
  await wllama.loadModelFromHF(
    { repo: model.repo, file: model.file },
    { ...params, progressCallback: ({ loaded, total }) => onProgress && onProgress(loaded, total) },
  );
  return wllama;
}
