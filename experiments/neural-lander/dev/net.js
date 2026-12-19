// A plain feed-forward network, no framework: inputs -> tanh hidden layers -> two outputs.
//
// Every weight has a readable name, which is what the language model reads and writes:
//   a3.vy      weight from input vy into hidden neuron a3 (first hidden layer is a, then b, c)
//   b2.a5      weight from a5 into b2
//   thrust.b2  weight from b2 into the thrust output
//   a3.bias    a3's bias

// Every input is divided by `scale` and clamped to -1..1 (see Flight.inputs). `was` is the
// scale before inputs were normalized; fromJSON uses it to convert weights saved back then.
export const INPUTS = [
  { id: "dx", scale: 350, was: 200, desc: "(pad x - ship x) / 350 m, -1..1; + means the pad is to the right, 0 straight above it" },
  { id: "alt", scale: 300, was: 200, desc: "height above the ground / 300 m, 0..1; 0 on the ground" },
  { id: "vx", scale: 30, was: 20, desc: "sideways speed / 30 m/s, -1..1; + means moving right" },
  { id: "vy", scale: 30, was: 20, desc: "vertical speed / 30 m/s, -1..1; + means moving up, - falling (a safe touchdown is above -0.27)" },
  { id: "ang", scale: Math.PI, was: 1, desc: "tilt / 180°, -1..1; 0 upright, + nose tilted right (a safe touchdown is within ±0.08)" },
  { id: "fuel", scale: 1, was: 1, desc: "fuel left, 0..1; 1 full, 0 empty" },
];
export const INPUTS_V = 2;

export const OUTPUTS = [
  { id: "thrust", act: "sigmoid", desc: "sigmoid -> main engine throttle 0..1 (0.5 just cancels gravity)" },
  { id: "turn", act: "tanh", desc: "tanh -> rotation, -1 turns left (counter-clockwise) .. +1 turns right" },
];

export const WMAX = 4;
const LETTERS = "abcdefgh";

const sigmoid = (v) => 1 / (1 + Math.exp(-v));

export class Net {
  constructor(hidden, rng = Math.random) {
    this.hidden = hidden.slice();
    this.sizes = [INPUTS.length, ...hidden, OUTPUTS.length];
    this.layers = [];
    for (let l = 1; l < this.sizes.length; l++) {
      const nIn = this.sizes[l - 1], nOut = this.sizes[l];
      const scale = Math.sqrt(1 / nIn) * 1.2;
      const w = new Float64Array(nOut * nIn);
      for (let i = 0; i < w.length; i++) w[i] = round2((rng() * 2 - 1) * scale);
      this.layers.push({ nIn, nOut, w, b: new Float64Array(nOut) });
    }
    // Activations of the last forward pass, for the diagram.
    this.acts = this.sizes.map((n) => new Float64Array(n));
  }

  forward(x) {
    let a = this.acts[0];
    for (let i = 0; i < a.length; i++) a[i] = x[i];
    const L = this.layers.length;
    for (let l = 0; l < L; l++) {
      const { nIn, nOut, w, b } = this.layers[l];
      const out = this.acts[l + 1];
      for (let o = 0; o < nOut; o++) {
        let s = b[o];
        for (let i = 0; i < nIn; i++) s += w[o * nIn + i] * a[i];
        out[o] = l < L - 1 ? Math.tanh(s) : OUTPUTS[o].act === "sigmoid" ? sigmoid(s) : Math.tanh(s);
      }
      a = out;
    }
    return a;
  }

  // Names of the neurons in layer l (0 = inputs, last = outputs).
  names(l) {
    if (l === 0) return INPUTS.map((i) => i.id);
    if (l === this.sizes.length - 1) return OUTPUTS.map((o) => o.id);
    return Array.from({ length: this.sizes[l] }, (_, k) => `${LETTERS[l - 1]}${k + 1}`);
  }

  // Every weight as { name, l, o, i } (i = -1 for a bias), in reading order.
  all() {
    const out = [];
    this.layers.forEach((layer, l) => {
      const to = this.names(l + 1), from = this.names(l);
      for (let o = 0; o < layer.nOut; o++) {
        for (let i = 0; i < layer.nIn; i++) out.push({ name: `${to[o]}.${from[i]}`, l, o, i });
        out.push({ name: `${to[o]}.bias`, l, o, i: -1 });
      }
    });
    return out;
  }

  find(name) {
    const [to, from] = name.split(".");
    for (let l = 0; l < this.layers.length; l++) {
      const o = this.names(l + 1).indexOf(to);
      if (o < 0) continue;
      const i = from === "bias" ? -1 : this.names(l).indexOf(from);
      if (from !== "bias" && i < 0) return null;
      return { name, l, o, i };
    }
    return null;
  }

  get(ref) {
    const L = this.layers[ref.l];
    return ref.i < 0 ? L.b[ref.o] : L.w[ref.o * L.nIn + ref.i];
  }

  set(ref, v) {
    v = round2(Math.max(-WMAX, Math.min(WMAX, v)));
    const L = this.layers[ref.l];
    if (ref.i < 0) L.b[ref.o] = v;
    else L.w[ref.o * L.nIn + ref.i] = v;
    return v;
  }

  // One line per neuron: "a1: dx=+0.42 alt=-1.10 ... bias=+0.05".
  table() {
    const lines = [];
    this.layers.forEach((layer, l) => {
      const to = this.names(l + 1), from = this.names(l);
      for (let o = 0; o < layer.nOut; o++) {
        const parts = from.map((f, i) => `${f}=${fmt(layer.w[o * layer.nIn + i])}`);
        parts.push(`bias=${fmt(layer.b[o])}`);
        lines.push(`${to[o]}: ${parts.join(" ")}`);
      }
    });
    return lines.join("\n");
  }

  toJSON() {
    return { hidden: this.hidden, inputs: INPUTS_V, layers: this.layers.map((L) => ({ w: [...L.w], b: [...L.b] })) };
  }

  static fromJSON(j) {
    const n = new Net(j.hidden, () => 0.5);
    j.layers.forEach((L, k) => {
      if (!n.layers[k] || L.w.length !== n.layers[k].w.length) throw new Error("shape mismatch");
      n.layers[k].w.set(L.w);
      n.layers[k].b.set(L.b);
    });
    // Saved before the inputs were normalized: scale the first layer's weights so the network
    // computes the same thing from the new inputs (exactly, unless an input hits its clamp).
    if (!j.inputs) {
      const L0 = n.layers[0];
      for (let o = 0; o < L0.nOut; o++) {
        INPUTS.forEach((inp, i) => { L0.w[o * L0.nIn + i] = round2(L0.w[o * L0.nIn + i] * inp.scale / inp.was); });
      }
    }
    return n;
  }

  clone() { return Net.fromJSON(this.toJSON()); }
}

export const round2 = (v) => Math.round(v * 100) / 100;
export const fmt = (v) => (v >= 0 ? "+" : "") + v.toFixed(2);

// "8" or "8,6" -> [8] / [8, 6]; 1..3 layers of 2..12 neurons.
export function parseHidden(text) {
  const h = String(text).split(/[\s,x×]+/).filter(Boolean).map(Number);
  if (!h.length || h.length > 3 || h.some((n) => !Number.isInteger(n) || n < 2 || n > 12)) return null;
  return h;
}
