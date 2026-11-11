import { describe, expect, it } from "vitest";
import { drawCrop, fitCrop, moveCrop, pixelCrop, resizeCrop, transformedBounds, type CropHandle } from "@/components/tools/workspace/cropper/geometry";

describe("interactive crop geometry", () => {
  it("fits a selected aspect ratio and computes rotated image bounds", () => {
    expect(transformedBounds(400, 300, 90)).toEqual({ width: 300, height: 400 });
    expect(transformedBounds(400, 300, -180)).toEqual({ width: 400, height: 300 });
    expect(fitCrop({ width: 400, height: 300 }, 1)).toEqual({ x: 50, y: 0, width: 300, height: 300 });
  });
  it("moves the frame without allowing it outside the image", () => {
    expect(moveCrop({ x: 10, y: 20, width: 100, height: 80 }, 1000, -100, { width: 400, height: 300 })).toEqual({ x: 300, y: 0, width: 100, height: 80 });
  });
  it("resizes each corner and edge without crossing the opposite edge", () => {
    const crop = { x: 50, y: 40, width: 200, height: 150 }, bounds = { width: 400, height: 300 };
    for (const handle of ["nw", "n", "ne", "e", "se", "s", "sw", "w"] as CropHandle[]) {
      for (const delta of [-1000, -1, 0, 1, 1000]) {
        const result = resizeCrop(crop, handle, delta, delta, bounds);
        expect(result.x).toBeGreaterThanOrEqual(0); expect(result.y).toBeGreaterThanOrEqual(0);
        expect(result.width).toBeGreaterThanOrEqual(1); expect(result.height).toBeGreaterThanOrEqual(1);
        expect(result.x + result.width).toBeLessThanOrEqual(bounds.width); expect(result.y + result.height).toBeLessThanOrEqual(bounds.height);
      }
    }
  });
  it("keeps aspect ratios locked across all eight handles and image boundaries", () => {
    const bounds = { width: 400, height: 300 };
    for (const ratio of [1, 4/3, 3/4, 16/9, 9/16]) {
      const crop = fitCrop(bounds, ratio);
      for (const handle of ["nw", "n", "ne", "e", "se", "s", "sw", "w"] as CropHandle[]) {
        for (const delta of [-1000, -20, 0, 20, 1000]) {
          const result = resizeCrop(crop, handle, delta, -delta, bounds, ratio);
          expect(result.width / result.height).toBeCloseTo(ratio, 6);
          expect(result.x).toBeGreaterThanOrEqual(-1e-8); expect(result.y).toBeGreaterThanOrEqual(-1e-8);
          expect(result.x + result.width).toBeLessThanOrEqual(bounds.width + 1e-8); expect(result.y + result.height).toBeLessThanOrEqual(bounds.height + 1e-8);
        }
      }
    }
  });
  it("draws new crops in either drag direction, respecting aspect ratio", () => {
    const bounds = { width: 400, height: 300 };
    expect(drawCrop({ x: 300, y: 250 }, { x: 100, y: 50 }, bounds)).toEqual({ x: 100, y: 50, width: 200, height: 200 });
    const crop = drawCrop({ x: 10, y: 20 }, { x: 210, y: 220 }, bounds, 16/9);
    expect(crop.width / crop.height).toBeCloseTo(16/9);
  });
  it("rounds export edges safely for tiny or fractional crop areas", () => {
    expect(pixelCrop({ x: 399.9, y: 299.9, width: 0.1, height: 0.1 }, { width: 400, height: 300 })).toEqual({ x: 399, y: 299, width: 1, height: 1 });
  });
});
