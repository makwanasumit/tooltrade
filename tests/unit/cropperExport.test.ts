// @vitest-environment node
import { createRequire } from "node:module";
import { afterEach, expect, it, vi } from "vitest";
import { cropTransformedImage } from "@/features/expansion/imageEngine";
const require = createRequire(import.meta.url);
// PDF.js already includes this optional native canvas implementation on supported platforms.
const nativeRequire = createRequire(require.resolve("pdfjs-dist/package.json"));
const native = (() => { try { return nativeRequire("@napi-rs/canvas"); } catch { return null; } })();
afterEach(() => vi.unstubAllGlobals());
it.skipIf(!native)("exports the selected rotated/flipped pixels rather than rotating a pre-cropped rectangle", async () => {
  const source = native.createCanvas(2, 3), context = source.getContext("2d");
  const colors = ["#ff0000", "#00ff00", "#0000ff", "#ffff00", "#ff00ff", "#00ffff"];
  colors.forEach((color, index) => { context.fillStyle = color; context.fillRect(index % 2, Math.floor(index / 2), 1, 1); });
  const file = new Blob([source.toBuffer("image/png")], { type: "image/png" });
  vi.stubGlobal("createImageBitmap", async (blob: Blob) => { const image = await native.loadImage(Buffer.from(await blob.arrayBuffer())); image.close = () => {}; return image; });
  vi.stubGlobal("document", { createElement: () => {
    const canvas = native.createCanvas(1, 1);
    canvas.toBlob = (callback: (blob: Blob) => void) => callback(new Blob([canvas.toBuffer("image/png")], { type: "image/png" }));
    return canvas;
  } });
  const options = { x: 1, y: 0, width: 2, height: 2, rotation: 90, flipX: false, flipY: false, format: "image/png", background: "#ffffff" };
  const result = await cropTransformedImage(file, options);
  const output = await native.loadImage(Buffer.from(await result.files![0]!.blob.arrayBuffer()));
  const decoded = native.createCanvas(output.width, output.height), pixels = decoded.getContext("2d"); pixels.drawImage(output, 0, 0);
  expect([output.width, output.height]).toEqual([2, 2]);
  expect(Array.from(pixels.getImageData(0, 0, 2, 2).data)).toEqual([0,0,255,255, 255,0,0,255, 255,255,0,255, 0,255,0,255]);
  const gray = await cropTransformedImage(file, { ...options, grayscale: true, brightness: 90, outputWidth: 4, outputHeight: 4 });
  const grayImage = await native.loadImage(Buffer.from(await gray.files![0]!.blob.arrayBuffer()));
  expect([grayImage.width, grayImage.height]).toEqual([4, 4]);
  const grayCanvas = native.createCanvas(4, 4), grayContext = grayCanvas.getContext("2d"); grayContext.drawImage(grayImage, 0, 0);
  const grayPixels = grayContext.getImageData(0, 0, 4, 4).data;
  for (let index = 0; index < grayPixels.length; index += 4) { expect(Math.abs(grayPixels[index] - grayPixels[index + 1])).toBeLessThanOrEqual(1); expect(Math.abs(grayPixels[index + 1] - grayPixels[index + 2])).toBeLessThanOrEqual(1); }
  const flipped = await cropTransformedImage(file, { ...options, x: 0, width: 1, flipX: true });
  const flippedImage = await native.loadImage(Buffer.from(await flipped.files![0]!.blob.arrayBuffer()));
  const flipCanvas = native.createCanvas(1, 2), flipPixels = flipCanvas.getContext("2d"); flipPixels.drawImage(flippedImage, 0, 0);
  expect(Array.from(flipPixels.getImageData(0, 0, 1, 2).data)).toEqual([255,0,0,255, 0,255,0,255]);
});
