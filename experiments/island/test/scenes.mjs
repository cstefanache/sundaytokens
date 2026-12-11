// The intent mind's fixed scenes with the stub decider (its probabilities follow the code's
// scores). For the model's own answers, run island.scenes() in the browser with a model loaded.
//
//   node experiments/island/test/scenes.mjs

const dev = new URL("../dev/", import.meta.url).href;
const { runScenes } = await import(dev + "scenes.js");

const stub = {
  name: "stub",
  decide({ options }) {
    const max = Math.max(...options.map((o) => o.score));
    const ex = options.map((o) => Math.exp((o.score - max) / 0.45));
    const sum = ex.reduce((a, b) => a + b, 0);
    const probs = Object.fromEntries(options.map((o, i) => [o.name, ex[i] / sum]));
    const name = options[ex.indexOf(Math.max(...ex))].name;
    return Promise.resolve({ name, probs });
  },
  text: (r) => Promise.resolve(r.fallback),
};

await runScenes(stub);
