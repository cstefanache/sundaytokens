// Tiny chiptune sound effects with WebAudio. No files: every sound is one or two oscillators.
// Browsers only allow audio after a user gesture, so unlock() runs on the first click.

let ac = null;

function tone(freq, dur = 0.08, type = "square", vol = 0.04, to = 0, delay = 0) {
  if (!ac || sfx.muted) return;
  const t = ac.currentTime + delay;
  const o = ac.createOscillator(), g = ac.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  if (to) o.frequency.exponentialRampToValueAtTime(to, t + dur);
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(ac.destination);
  o.start(t);
  o.stop(t + dur + 0.02);
}

let lastSaved = 0;

export const sfx = {
  muted: false,
  unlock() {
    try {
      ac ||= new (window.AudioContext || window.webkitAudioContext)();
      if (ac.state === "suspended") ac.resume();
    } catch {}
  },
  tool(hi) { tone(hi ? 880 : 660, 0.05, "square", 0.03); },
  place() { tone(220, 0.18, "sawtooth", 0.03, 880); },
  line() { tone(330, 0.1, "triangle", 0.06, 660); },
  start() { [392, 523, 659].forEach((f, i) => tone(f, 0.09, "square", 0.035, 0, i * 0.06)); },
  stop() { [523, 392, 262].forEach((f, i) => tone(f, 0.08, "square", 0.03, 0, i * 0.05)); },
  clear() { tone(600, 0.25, "sawtooth", 0.03, 60); },
  deny() { tone(140, 0.07, "square", 0.05); tone(110, 0.1, "square", 0.05, 0, 0.08); },
  // pitch climbs while grains pour in quickly; the very last one gets a brighter ping
  saved(combo, left) {
    if (!ac) return;
    const now = ac.currentTime;
    if (now - lastSaved < 0.035 && left > 0) return;
    lastSaved = now;
    tone(left === 0 ? 1320 : 520 * Math.pow(2, Math.min(combo, 24) / 24), 0.07, "sine", 0.06);
  },
  win() {
    [523, 659, 784, 1047, 784, 1047].forEach((f, i) => tone(f, 0.12, "square", 0.04, 0, i * 0.08));
  },
};
