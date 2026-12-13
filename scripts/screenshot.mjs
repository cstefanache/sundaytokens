// Takes a screenshot of experiments/<slug>/prod and saves it as experiments/<slug>/thumb.png.
//
//   npm run shot -- island                          default query and wait
//   npm run shot -- island "?model=stub&seed=x" 60  query string, seconds of (virtual) play first
//
// Serves prod/ on a local port, opens it in headless Google Chrome at 1280x800 (the 16:10
// the cards use), lets it run, and writes the PNG. Run `npm run build -- <slug>` first.
// The query and wait can also be set in index.md front matter: thumbQuery, thumbWait.

import { execFile } from "node:child_process";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";

const CHROME = process.env.CHROME || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".mjs": "text/javascript",
  ".css": "text/css", ".json": "application/json", ".png": "image/png", ".svg": "image/svg+xml",
  ".wasm": "application/wasm", ".jpg": "image/jpeg", ".webp": "image/webp" };

const [slug, argQuery, argWait] = process.argv.slice(2);
if (!slug) { console.error("usage: npm run shot -- <slug> [query] [seconds]"); process.exit(1); }
const dir = path.resolve(import.meta.dirname, "..", "experiments", slug);
const prod = path.join(dir, "prod");
if (!fs.existsSync(path.join(prod, "index.html"))) {
  console.error(`no ${prod}/index.html; run npm run build -- ${slug} first`); process.exit(1);
}

const front = fs.readFileSync(path.join(dir, "index.md"), "utf8").split(/^---$/m)[1] || "";
const fm = (k) => front.match(new RegExp(`^${k}:\\s*"?([^"\\n]*)"?`, "m"))?.[1];
const query = argQuery ?? fm("thumbQuery") ?? "";
const wait = Number(argWait ?? fm("thumbWait") ?? 30);

const server = http.createServer((req, res) => {
  const rel = decodeURIComponent(new URL(req.url, "http://x").pathname).replace(/^\/+/, "") || "index.html";
  const file = path.join(prod, rel);
  if (!file.startsWith(prod) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) {
    res.writeHead(404).end(); return;
  }
  res.writeHead(200, {
    "Content-Type": TYPES[path.extname(file)] || "application/octet-stream",
  });
  fs.createReadStream(file).pipe(res);
});

server.listen(0, "127.0.0.1", () => {
  const url = `http://127.0.0.1:${server.address().port}/index.html${query}`;
  const out = path.join(dir, "thumb.png");
  const other = fs.readdirSync(dir).filter((f) => /^thumb\./.test(f) && f !== "thumb.png");
  if (other.length) {
    console.error(`${slug} already has ${other.join(", ")}; delete it first so the page uses thumb.png`);
    server.close(); process.exit(1);
  }
  // Async on purpose: a sync call would block this process, and with it the server Chrome loads from.
  execFile(CHROME, ["--headless=new", "--disable-gpu", "--hide-scrollbars", "--mute-audio",
    "--window-size=1280,800", `--virtual-time-budget=${wait * 1000}`, `--screenshot=${out}`, url],
    { timeout: (wait + 60) * 1000 }, (err) => {
      server.close();
      if (err) { console.error(`${slug}: Chrome failed: ${err.message}`); process.exit(1); }
      console.log(`▸ ${slug}: ${url} -> thumb.png`);
    });
});
