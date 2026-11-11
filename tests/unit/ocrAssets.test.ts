// @vitest-environment node
import { createHash } from "node:crypto";
import { readFileSync, existsSync } from "node:fs";
import path from "node:path";
import { expect, it } from "vitest";
import manifest from "../../public/vendor/ocr/manifest.json";
it("ships the pinned OCR release assets and matching checksums, including WASM fallbacks and English data", () => {
  const root = path.join(process.cwd(), "public/vendor/ocr");
  for (const asset of manifest.files) {
    const bytes = readFileSync(path.join(root, asset.path));
    expect(bytes.length).toBe(asset.bytes); expect(createHash("sha256").update(bytes).digest("hex")).toBe(asset.sha256);
  }
  for (const filename of ["tesseract.min.js", "worker.min.js", "core/tesseract-core-lstm.wasm.js", "core/tesseract-core-simd-lstm.wasm.js", "core/tesseract-core-relaxedsimd-lstm.wasm.js", "lang/eng.traineddata.gz"]) expect(existsSync(path.join(root, filename))).toBe(true);
  expect(manifest.packages.map(p => `${p.name}@${p.version}`)).toEqual(["tesseract.js@7.0.0", "tesseract.js-core@7.0.0", "@tesseract.js-data/eng@1.0.0"]);
});
