/** Copy already-installed, reviewed decoder assets into self-hosted public paths.
 * No network calls and no automatic publishing. See docs/tool-expansion-status.md.
 */
import { createRequire } from "node:module";
import { promises as fs } from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
const require = createRequire(import.meta.url);
const root = process.cwd();
async function packageRoot(name) {
  let current;
  try { current = path.dirname(require.resolve(name)); } catch { throw new Error(`Missing package ${name}. Install a reviewed, pinned version before preparing assets.`); }
  for (;;) {
    try { const json = JSON.parse(await fs.readFile(path.join(current, "package.json"), "utf8")); if (json.name === name) return { path: current, json }; } catch { /* walk to the package root */ }
    const parent = path.dirname(current); if (parent === current) throw new Error(`Cannot locate package ${name}.`); current = parent;
  }
}
async function copy(from, to) { await fs.mkdir(path.dirname(to), { recursive: true }); await fs.copyFile(from, to); }
const args = process.argv.slice(2);
const requested = args.length ? args : ["qr", "ocr"]; // HEIC needs a separately reviewed CSP-compatible build.
const manifest = [];
try {
  for (const name of requested) {
    if (name === "qr") {
      const pkg = await packageRoot("jsqr");
      await copy(path.join(pkg.path, "dist/jsQR.js"), path.join(root, "public/vendor/qr/jsQR.js"));
      await copy(path.join(pkg.path, "LICENSE"), path.join(root, "public/vendor/qr/LICENSE"));
      manifest.push({ tool: name, package: pkg.json.name, version: pkg.json.version, license: pkg.json.license });
    } else if (name === "ocr") {
      const vendoredManifest = path.join(root, "public/vendor/ocr/manifest.json");
      try {
        const saved = JSON.parse(await fs.readFile(vendoredManifest, "utf8"));
        for (const asset of saved.files) {
          const bytes = await fs.readFile(path.join(root, "public/vendor/ocr", asset.path));
          if (bytes.length !== asset.bytes || createHash("sha256").update(bytes).digest("hex") !== asset.sha256) throw new Error(`OCR asset integrity mismatch: ${asset.path}`);
        }
        manifest.push(...saved.packages);
        console.log("Verified vendored OCR engine, runtime and English language assets.");
        continue;
      } catch (error) { if (error.code !== "ENOENT") throw error; }
      const pkg = await packageRoot("tesseract.js"), core = await packageRoot("tesseract.js-core"), lang = await packageRoot("@tesseract.js-data/eng");
      for (const file of ["tesseract.min.js", "worker.min.js"]) await copy(path.join(pkg.path, "dist", file), path.join(root, "public/vendor/ocr", file));
      for (const file of await fs.readdir(core.path)) if (/^tesseract-core.*\.(js|wasm)$/.test(file)) await copy(path.join(core.path, file), path.join(root, "public/vendor/ocr/core", file));
      await copy(path.join(lang.path, "4.0.0_best_int/eng.traineddata.gz"), path.join(root, "public/vendor/ocr/lang/eng.traineddata.gz"));
      for (const asset of [pkg, core, lang]) {
        const license = (await fs.readdir(asset.path)).find(file => /^license/i.test(file));
        if (license) await copy(path.join(asset.path, license), path.join(root, "public/vendor/ocr/licenses", asset.json.name.replaceAll("/", "-") + "-LICENSE"));
        manifest.push({ tool: name, package: asset.json.name, version: asset.json.version, license: asset.json.license });
      }
    } else throw new Error(`Unsupported asset group: ${name}. HEIC requires a reviewed CSP-compatible standalone build at public/vendor/heic/heic-to.js.`);
  }
  const files = [];
  async function walk(dir) { for (const item of await fs.readdir(dir, { withFileTypes: true })) { const filename = path.join(dir, item.name); if (item.isDirectory()) await walk(filename); else files.push({ path: path.relative(root, filename), bytes: (await fs.stat(filename)).size }); } }
  await walk(path.join(root, "public/vendor"));
  await fs.writeFile(path.join(root, "public/vendor/manifest.json"), JSON.stringify({ packages: manifest, files }, null, 2));
  console.log("Copied local assets. Verify licenses, asset URLs, download sizes, and device behavior before publishing any tool.");
} catch (error) { console.error(error.message); process.exitCode = 1; }
