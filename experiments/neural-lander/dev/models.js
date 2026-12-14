// Past models: the best network of every training run (one per run and set of levels), kept
// in this browser so it can be flown again later just to watch, with no editing.

const KEY = "neural-lander:models";
const MAX = 24;

export function loadModels() {
  try {
    const m = JSON.parse(localStorage.getItem(KEY));
    if (Array.isArray(m)) return m;
  } catch { /* none or broken */ }
  return [];
}

function store(list) {
  try { localStorage.setItem(KEY, JSON.stringify(list.slice(0, MAX))); } catch { /* full or private */ }
}

// entry: { id, saved, avg, landed, n, round, editor, hidden, net, levels, perRound, skip, vary }.
// The same id replaces the older entry, so a run keeps only its best.
export function recordBest(entry) {
  store([entry, ...loadModels().filter((m) => m.id !== entry.id)]);
}

export function deleteModel(id) {
  store(loadModels().filter((m) => m.id !== id));
}
