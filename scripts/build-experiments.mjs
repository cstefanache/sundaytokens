// Builds experiments/<slug>/dev  ->  experiments/<slug>/prod
//
//   npm run build            build every experiment
//   npm run build -- life    build only experiments/life
//
// Default pipeline (no package.json in dev/):
//   dev/main.js (or index.js)  -> bundled + minified to prod/main.js (imports are followed)
//   *.sw.js                    -> minified on its own (service workers can't be bundled)
//   other .js files            -> skipped, they are expected to be imported by the entry
//   *.css                      -> minified
//   *.html                     -> comments and whitespace between tags removed
//   anything else              -> copied as is (images, audio, json, ...)
//
// Custom pipeline: if dev/package.json has a "build" script, it is run instead
// (npm run build inside dev/) and must write its output to ../prod.

import { build, transform } from "esbuild";
import { execSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..", "experiments");
const only = process.argv.slice(2);
const ENTRIES = ["main.js", "index.js", "main.ts", "index.ts"];

function walk(dir, base = dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const full = path.join(dir, e.name);
    if (e.name === "node_modules" || e.name.startsWith(".")) return [];
    return e.isDirectory() ? walk(full, base) : [path.relative(base, full)];
  });
}

function minifyHtml(html) {
  return html
    .replace(/<!--(?!\[if)[\s\S]*?-->/g, "")
    .replace(/>\s+</g, "><")
    .replace(/\n\s*/g, "\n")
    .trim();
}

async function buildOne(slug) {
  const dev = path.join(root, slug, "dev");
  const prod = path.join(root, slug, "prod");
  if (!fs.existsSync(dev)) return;

  const pkgPath = path.join(dev, "package.json");
  if (fs.existsSync(pkgPath) && JSON.parse(fs.readFileSync(pkgPath, "utf8")).scripts?.build) {
    console.log(`▸ ${slug}: custom build (dev/package.json)`);
    execSync("npm run build", { cwd: dev, stdio: "inherit" });
    return;
  }

  fs.rmSync(prod, { recursive: true, force: true });
  fs.mkdirSync(prod, { recursive: true });

  const files = walk(dev);
  const entry = ENTRIES.find((e) => files.includes(e));
  let count = 0;

  if (entry) {
    await build({
      entryPoints: [path.join(dev, entry)],
      outfile: path.join(prod, entry.replace(/\.ts$/, ".js")),
      bundle: true,
      minify: true,
      format: "esm",
      target: "es2020",
      legalComments: "none",
      logLevel: "warning",
    });
    count++;
  }

  for (const rel of files) {
    const src = path.join(dev, rel);
    const out = path.join(prod, rel);
    const ext = path.extname(rel).toLowerCase();
    if (rel.endsWith(".sw.js")) {
      fs.mkdirSync(path.dirname(out), { recursive: true });
      const { code } = await transform(fs.readFileSync(src, "utf8"), { loader: "js", minify: true });
      fs.writeFileSync(out, code);
      count++;
      continue;
    }
    if ([".js", ".ts", ".mjs"].includes(ext)) continue; // bundled into the entry
    fs.mkdirSync(path.dirname(out), { recursive: true });
    if (ext === ".css") {
      const { code } = await transform(fs.readFileSync(src, "utf8"), { loader: "css", minify: true });
      fs.writeFileSync(out, code);
    } else if (ext === ".html") {
      fs.writeFileSync(out, minifyHtml(fs.readFileSync(src, "utf8")));
    } else {
      fs.copyFileSync(src, out);
    }
    count++;
  }
  console.log(`▸ ${slug}: ${count} file(s) -> prod/`);
}

const slugs = only.length
  ? only
  : fs.readdirSync(root, { withFileTypes: true }).filter((e) => e.isDirectory()).map((e) => e.name);

for (const slug of slugs) await buildOne(slug);
