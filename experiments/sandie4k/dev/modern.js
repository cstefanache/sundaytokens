// The "modern" skin: same game state, drawn as a neon CRT toy with sound and feedback.
// It never writes to the game state; main.js just hands it a view every frame and
// forwards events (fan placed, grain saved, level cleared, action denied, ...).

import { sfx } from "./sfx.js";

const AMBER = "#ffb000", GREEN = "#7cff6b", PINK = "#ff5c8a", CYAN = "#4fd1ff";
const SAND = ["#f6d58e", "#e9c16b", "#f2c879", "#d9a95a", "#fbe3a8"];

// Same hit areas as the applet, so both skins play identically.
const BTN = {
  clear: [10, 241, 30, 13], stop: [10, 256, 30, 13],
  fan: [150, 241, 35, 13], line: [150, 256, 35, 13], start: [260, 241, 35, 13],
};
const MUTE = [260, 257, 35, 12];
const inside = (r, x, y) => x >= r[0] && x <= r[0] + r[2] && y >= r[1] && y <= r[1] + r[3];

const DENY_TEXT = {
  fan: "no fans left",
  line: "no lines left",
  tool: "pick FAN or LINE first",
  running: "press STOP to build again",
};

export function createModern() {
  const fx = [];       // sparks
  const pops = [];     // floating "+1"
  let shake = 0, flash = 0, last = 0;
  let pressed = { name: "", t: 0 };
  let deny = { what: "", t: -1e9 };
  let toast = { text: "", t: -1e9 };
  let banner = { text: "", sub: "", t: -1e9 };
  let spawnT = 0, saveT = 0, emptySince = 0, combo = 0;
  let view = null;
  try { sfx.muted = localStorage.getItem("sandie4k:muted") === "1"; } catch {}

  const glow = document.createElement("canvas");
  glow.width = glow.height = 32;
  {
    const g = glow.getContext("2d");
    const r = g.createRadialGradient(16, 16, 0, 16, 16, 16);
    r.addColorStop(0, "rgba(255,210,120,0.9)");
    r.addColorStop(1, "rgba(255,170,60,0)");
    g.fillStyle = r; g.fillRect(0, 0, 32, 32);
  }

  function burst(x, y, color, n, speed = 1.2, life = 600) {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2, v = Math.random() * speed;
      fx.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 0.4, life, max: life, color });
    }
    if (fx.length > 600) fx.splice(0, fx.length - 600);
  }
  const press = (name) => { pressed = { name, t: performance.now() }; };
  const say = (text) => { toast = { text, t: performance.now() }; };
  const buzz = (ms) => { try { navigator.vibrate?.(ms); } catch {} };

  function event(type, d) {
    const now = performance.now();
    sfx.unlock();
    switch (type) {
      case "tool": press(d.tool); sfx.tool(d.tool === "fan" ? 1 : 0); break;
      case "start": press("start"); sfx.start(); combo = 0; break;
      case "stop": press("stop"); sfx.stop(); break;
      case "clear": press("clear"); sfx.clear(); flash = 0.35; break;
      case "fan": burst(d.x, d.y, GREEN, 18, 1.4); sfx.place(); break;
      case "line": {
        for (let i = 0; i <= 10; i++) {
          burst(d.x0 + ((d.x1 - d.x0) * i) / 10, d.y0 + ((d.y1 - d.y0) * i) / 10, AMBER, 2, 0.6, 400);
        }
        sfx.line();
        break;
      }
      case "deny":
        deny = { what: d.what, t: now }; shake = 2.5;
        say(DENY_TEXT[d.what] || "nope"); sfx.deny(); buzz(30);
        break;
      case "spawn": spawnT = now; break;
      case "saved": {
        const g = view?.s.goal || [0, 0];
        burst(g[0] + 1.5, g[1] + 1.5, PINK, 10, 1.3);
        pops.push({ x: g[0] + 1.5, y: g[1] - 4, t: now, text: d.need - d.n === 0 ? "DONE" : "+1" });
        combo = now - saveT < 600 ? combo + 1 : 0;
        saveT = now;
        sfx.saved(combo, d.need - d.n);
        break;
      }
      case "level":
        burst(d.goal[0] + 1.5, d.goal[1] + 1.5, PINK, 60, 2.5, 1200);
        burst(d.goal[0] + 1.5, d.goal[1] + 1.5, AMBER, 40, 2, 1200);
        banner = { text: "LEVEL CLEAR", sub: `next up: level ${d.level + 1}`, t: now };
        shake = 5; flash = 0.6; sfx.win(); buzz([40, 60, 40]);
        break;
    }
  }

  function pointer(x, y) {
    if (!inside(MUTE, x, y)) return false;
    sfx.unlock();
    sfx.muted = !sfx.muted;
    try { localStorage.setItem("sandie4k:muted", sfx.muted ? "1" : "0"); } catch {}
    press("mute");
    if (!sfx.muted) sfx.tool(1);
    return true;
  }

  function cursor(s) {
    const [x, y] = s.mouse;
    if (Object.values(BTN).some((r) => inside(r, x, y)) || inside(MUTE, x, y)) return "pointer";
    const field = x > 10 && x < 290 && y > 10 && y < 240;
    if (!field) return "default";
    if (s.running === 1) return "not-allowed";
    if (s.cmd === 2) return "none"; // the ghost fan is the cursor
    return s.cmd >= 3 ? "crosshair" : "default";
  }

  // ---------- drawing helpers (all in game units; the context is pre-scaled) ----------
  function rr(c, x, y, w, h, r) {
    c.beginPath();
    if (c.roundRect) c.roundRect(x, y, w, h, r); else c.rect(x, y, w, h);
  }
  function rotor(c, x, y, a, color, alpha = 1) {
    c.save();
    c.globalAlpha = alpha;
    c.fillStyle = color;
    const r = Math.PI / 180;
    for (const off of [0, 180]) {
      c.beginPath(); c.moveTo(x, y);
      c.arc(x, y, 4.5, -(a + off + 90) * r, -(a + off) * r);
      c.closePath(); c.fill();
    }
    c.beginPath(); c.arc(x, y, 1.2, 0, Math.PI * 2); c.fillStyle = "#0b1020"; c.fill();
    c.restore();
  }
  function zone(c, x, y, color, alpha) {
    const g = c.createRadialGradient(x, y, 0, x, y, 16);
    g.addColorStop(0, color); g.addColorStop(1, "rgba(0,0,0,0)");
    c.save(); c.globalAlpha = alpha; c.fillStyle = g;
    c.fillRect(x - 16, y - 16, 32, 32); c.restore();
  }

  function button(c, name, label, color, now, { active = false, disabled = false, mouse }) {
    const [x, y, w, h] = name === "mute" ? MUTE : BTN[name];
    const hover = !disabled && inside([x, y, w, h], mouse[0], mouse[1]);
    const pt = now - pressed.t;
    const p = pressed.name === name && pt < 160 ? 0.9 + (pt / 160) * 0.1 : hover ? 1.04 : 1;
    const dt = now - deny.t;
    const wob = deny.what === name && dt < 400 ? Math.sin(dt / 25) * 2 * (1 - dt / 400) : 0;
    c.save();
    c.translate(x + w / 2 + wob, y + h / 2);
    c.scale(p, p);
    rr(c, -w / 2, -h / 2, w, h, 3);
    c.fillStyle = active ? color : hover ? color + "40" : "rgba(255,255,255,0.04)";
    c.shadowColor = color;
    c.shadowBlur = active || hover ? 10 * view.k : 0;
    c.fill();
    c.shadowBlur = 0;
    c.lineWidth = 0.8;
    c.strokeStyle = disabled ? "#2a3245" : color;
    c.stroke();
    c.fillStyle = active ? "#06080d" : disabled ? "#3a4357" : color;
    c.font = "bold 7px ui-monospace, 'SF Mono', Menlo, Consolas, monospace";
    c.textAlign = "center"; c.textBaseline = "middle";
    c.fillText(label, 0, 0.5);
    c.restore();
  }

  function bar(c, x, y, w, v, color, label, value) {
    c.font = "6px ui-monospace, 'SF Mono', Menlo, Consolas, monospace";
    c.textBaseline = "alphabetic";
    c.fillStyle = "#6b7590"; c.textAlign = "left"; c.fillText(label, x, y - 2);
    c.fillStyle = color; c.textAlign = "right"; c.fillText(value, x + w, y - 2);
    rr(c, x, y, w, 4, 2); c.fillStyle = "#151c2c"; c.fill();
    if (v > 0) {
      rr(c, x, y, Math.max(4, w * Math.min(1, v)), 4, 2);
      c.fillStyle = color; c.shadowColor = color; c.shadowBlur = 8 * view.k;
      c.fill(); c.shadowBlur = 0;
    }
  }

  // ---------- frame ----------
  function draw(v) {
    view = v;
    const { ctx: c, canvas, s, px, py, k, ox, oy } = v;
    const now = performance.now();
    const dt = Math.min(50, now - (last || now));
    last = now;
    const running = s.running === 1;
    const left = s.need - s.saved;
    const [mx, my] = s.mouse;

    c.setTransform(1, 0, 0, 1, 0, 0);
    c.fillStyle = "#05070c";
    c.fillRect(0, 0, canvas.width, canvas.height);

    let sx = 0, sy = 0;
    if (shake > 0.05) {
      sx = (Math.random() - 0.5) * shake; sy = (Math.random() - 0.5) * shake;
      shake *= 0.88;
    } else shake = 0;
    c.setTransform(k, 0, 0, k, ox + sx * k, oy + sy * k);

    // field
    rr(c, 9, 9, 282, 232, 4);
    const bg = c.createLinearGradient(0, 10, 0, 240);
    bg.addColorStop(0, "#0d1324"); bg.addColorStop(1, "#090d18");
    c.fillStyle = bg; c.fill();
    c.strokeStyle = running ? GREEN + "80" : AMBER + "60";
    c.lineWidth = 1; c.shadowColor = c.strokeStyle; c.shadowBlur = 12 * k; c.stroke(); c.shadowBlur = 0;
    c.save();
    c.beginPath(); c.rect(10, 10, 280, 230); c.clip();
    c.strokeStyle = "rgba(124,255,107,0.05)"; c.lineWidth = 0.4;
    c.beginPath();
    for (let x = 20; x < 290; x += 10) { c.moveTo(x, 10); c.lineTo(x, 240); }
    for (let y = 20; y < 240; y += 10) { c.moveTo(10, y); c.lineTo(290, y); }
    c.stroke();

    // fans: airflow zone + spinning rotor
    for (const f of s.fans) {
      zone(c, f[0], f[1], GREEN, running ? 0.22 : 0.12);
      c.shadowColor = GREEN; c.shadowBlur = 8 * k;
      rotor(c, f[0], f[1], f[2], GREEN);
      c.shadowBlur = 0;
    }

    // walls
    c.lineCap = "round";
    c.strokeStyle = AMBER; c.lineWidth = 2;
    c.shadowColor = AMBER; c.shadowBlur = 10 * k;
    c.beginPath();
    for (const l of s.lines) { c.moveTo(l[0], l[1]); c.lineTo(l[2], l[3]); }
    c.stroke();
    c.shadowBlur = 0;
    c.strokeStyle = "#fff3d0"; c.lineWidth = 0.6; c.stroke();

    // line being drawn
    if (s.cmd === 4 && s.lineStart) {
      c.save();
      c.setLineDash([3, 2]); c.lineDashOffset = -now / 40;
      c.strokeStyle = AMBER; c.globalAlpha = 0.8; c.lineWidth = 1.5;
      c.beginPath(); c.moveTo(s.lineStart[0], s.lineStart[1]); c.lineTo(mx, my); c.stroke();
      c.restore();
      c.fillStyle = AMBER;
      c.beginPath(); c.arc(s.lineStart[0], s.lineStart[1], 1.8, 0, 7); c.fill();
    }

    // ghost cursor while building
    const inField = mx > 10 && mx < 290 && my > 10 && my < 240;
    if (!running && inField && s.cmd === 2) {
      const ok = s.fans.length < s.fansMax;
      zone(c, mx, my, ok ? GREEN : PINK, 0.18);
      c.strokeStyle = (ok ? GREEN : PINK) + "55"; c.lineWidth = 0.5;
      c.strokeRect(mx - 15, my - 15, 30, 30);
      rotor(c, mx, my, (now / 4) % 360, ok ? GREEN : PINK, 0.6);
    } else if (!running && inField && s.cmd === 3) {
      c.fillStyle = s.lines.length < s.linesMax ? AMBER : PINK;
      c.beginPath(); c.arc(mx, my, 1.4, 0, 7); c.fill();
    }

    // goal portal
    const [gx, gy] = s.goal;
    const gcx = gx + 1.5, gcy = gy + 1.5;
    const hit = Math.max(0, 1 - (now - saveT) / 300);
    zone(c, gcx, gcy, PINK, 0.35 + hit * 0.5);
    c.strokeStyle = PINK; c.lineWidth = 1;
    c.shadowColor = PINK; c.shadowBlur = 10 * k;
    c.beginPath(); c.arc(gcx, gcy, 4 + Math.sin(now / 250) * 0.8 + hit * 3, 0, 7); c.stroke();
    c.beginPath(); c.arc(gcx, gcy, 2, 0, 7); c.fillStyle = PINK; c.fill();
    c.shadowBlur = 0;

    // spout
    const [srx, sry] = s.src;
    const sp = Math.max(0, 1 - (now - spawnT) / 200);
    rr(c, srx - 3, sry - 7, 7, 5, 1.5);
    c.fillStyle = CYAN; c.shadowColor = CYAN; c.shadowBlur = (6 + sp * 10) * k;
    c.globalAlpha = 0.6 + sp * 0.4; c.fill(); c.globalAlpha = 1; c.shadowBlur = 0;
    rr(c, srx - 1, sry - 3, 3, 2, 0.5); c.fill();

    // grains: soft glow underneath, crisp pixel on top
    c.globalCompositeOperation = "lighter";
    c.globalAlpha = 0.22;
    for (let i = 0; i < s.spawned; i++) {
      if (px[i] === 1 && py[i] === 1) continue;
      c.drawImage(glow, px[i] - 2, py[i] - 2, 5, 5);
    }
    c.globalAlpha = 1;
    c.globalCompositeOperation = "source-over";
    for (let i = 0; i < s.spawned; i++) {
      if (px[i] === 1 && py[i] === 1) continue;
      c.fillStyle = SAND[i % SAND.length];
      c.fillRect(px[i], py[i], 1, 1);
    }

    // sparks
    for (let i = fx.length - 1; i >= 0; i--) {
      const p = fx[i];
      p.life -= dt;
      if (p.life <= 0) { fx.splice(i, 1); continue; }
      p.x += p.vx * dt / 16; p.y += p.vy * dt / 16; p.vy += 0.04 * dt / 16;
      c.globalAlpha = p.life / p.max;
      c.fillStyle = p.color;
      c.fillRect(p.x - 0.5, p.y - 0.5, 1, 1);
    }
    c.globalAlpha = 1;

    // "+1" popups
    c.font = "bold 7px ui-monospace, 'SF Mono', Menlo, Consolas, monospace";
    c.textAlign = "center"; c.textBaseline = "alphabetic";
    for (let i = pops.length - 1; i >= 0; i--) {
      const p = pops[i], t = (now - p.t) / 700;
      if (t >= 1) { pops.splice(i, 1); continue; }
      c.globalAlpha = 1 - t; c.fillStyle = "#fff";
      c.fillText(p.text, p.x, p.y - t * 10);
    }
    c.globalAlpha = 1;

    // last grain: slow motion vignette
    if (running && left === 1) {
      const pulse = 0.5 + Math.sin(now / 200) * 0.5;
      const vg = c.createRadialGradient(150, 125, 60, 150, 125, 170);
      vg.addColorStop(0, "rgba(255,92,138,0)"); vg.addColorStop(1, `rgba(255,92,138,${0.12 + pulse * 0.1})`);
      c.fillStyle = vg; c.fillRect(10, 10, 280, 230);
      c.font = "bold 10px ui-monospace, 'SF Mono', Menlo, Consolas, monospace";
      c.fillStyle = PINK; c.shadowColor = PINK; c.shadowBlur = 10 * k;
      c.fillText("LAST ONE", 150, 32); c.shadowBlur = 0;
    }

    // out of sand
    if (running && s.spawned >= s.total && left > 0) {
      emptySince ||= now;
      if (now - emptySince > 2500 && now - toast.t > 1600) say("out of sand · press STOP to retry");
    } else emptySince = 0;

    // toast
    const ta = now - toast.t;
    if (ta < 1600) {
      const a = Math.min(1, (1600 - ta) / 300, ta / 120);
      c.globalAlpha = a;
      c.font = "bold 7px ui-monospace, 'SF Mono', Menlo, Consolas, monospace";
      const w = c.measureText(toast.text).width + 12;
      rr(c, 150 - w / 2, 216, w, 13, 6);
      c.fillStyle = "rgba(5,7,12,0.85)"; c.fill();
      c.strokeStyle = PINK; c.lineWidth = 0.7; c.stroke();
      c.fillStyle = "#fff"; c.textBaseline = "middle";
      c.fillText(toast.text, 150, 222.8);
      c.globalAlpha = 1;
    }

    // level banner
    const ba = (now - banner.t) / 1800;
    if (ba < 1) {
      const pop = Math.min(1, ba * 6);
      c.save();
      c.globalAlpha = Math.min(1, (1 - ba) * 4);
      c.translate(150, 115); c.scale(0.6 + pop * 0.4, 0.6 + pop * 0.4);
      c.textBaseline = "middle";
      c.font = "bold 22px ui-monospace, 'SF Mono', Menlo, Consolas, monospace";
      c.fillStyle = AMBER; c.shadowColor = AMBER; c.shadowBlur = 20 * k;
      c.fillText(banner.text, 0, 0);
      c.shadowBlur = 0;
      c.font = "8px ui-monospace, 'SF Mono', Menlo, Consolas, monospace";
      c.fillStyle = "#cfd6e6"; c.fillText(banner.sub, 0, 18);
      c.restore();
    }

    if (flash > 0.01) {
      c.fillStyle = `rgba(255,240,210,${flash})`; c.fillRect(10, 10, 280, 230);
      flash *= 0.85;
    }
    c.restore(); // field clip

    // ---------- HUD ----------
    const m = s.mouse;
    button(c, "clear", "CLEAR", PINK, now, { mouse: m });
    const stopPulse = emptySince && now - emptySince > 2500 && Math.sin(now / 150) > 0;
    button(c, "stop", "STOP", PINK, now, { mouse: m, active: stopPulse });
    button(c, "fan", `FAN ${s.fansMax - s.fans.length}`, GREEN, now,
      { mouse: m, active: s.cmd === 2 && !running, disabled: running });
    button(c, "line", `LINE ${s.linesMax - s.lines.length}`, AMBER, now,
      { mouse: m, active: (s.cmd === 3 || s.cmd === 4) && !running, disabled: running });
    button(c, "start", running ? "● LIVE" : "▶ START", GREEN, now,
      { mouse: m, active: running && Math.sin(now / 300) > -0.3, disabled: false });
    button(c, "mute", sfx.muted ? "♪ OFF" : "♪ ON", "#8a93a8", now, { mouse: m });

    // level badge
    c.textAlign = "center"; c.textBaseline = "alphabetic";
    c.font = "6px ui-monospace, 'SF Mono', Menlo, Consolas, monospace";
    c.fillStyle = "#6b7590"; c.fillText("LEVEL", 95, 250);
    c.font = "bold 13px ui-monospace, 'SF Mono', Menlo, Consolas, monospace";
    c.fillStyle = AMBER; c.shadowColor = AMBER; c.shadowBlur = 8 * k;
    c.fillText(`${s.level + 1}/${v.levels}`, 95, 265);
    c.shadowBlur = 0;

    // progress
    bar(c, 10, 285, 135, s.saved / s.need, PINK, "SAVED", `${s.saved}/${s.need}`);
    bar(c, 160, 285, 130, (s.total - s.spawned) / s.total, SAND[1], "SAND", `${s.total - s.spawned}`);

    // scanlines over everything
    c.fillStyle = "rgba(0,0,0,0.18)";
    for (let y = 0; y < 305; y += 2) c.fillRect(0, y, 300, 0.6);
  }

  return { draw, event, pointer, cursor };
}
