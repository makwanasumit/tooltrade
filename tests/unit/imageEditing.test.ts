import { describe, expect, it } from "vitest";
import { exportDimensions, imageFilter, normalizeRotation, parseAspectRatio } from "@/components/tools/workspace/cropper/editing";

describe("custom crop and basic editing", () => {
  it("accepts custom width:height ratios without accepting zero, infinity or excessive ratios", () => {
    expect(parseAspectRatio("5", "2")).toBe(2.5);
    expect(parseAspectRatio("2.5", "1")).toBe(2.5);
    for (const [w, h] of [["", "2"], ["0", "1"], ["1", "0"], ["-2", "1"], ["Infinity", "1"], ["10000", "0.1"]]) expect(() => parseAspectRatio(w!, h!)).toThrow();
  });
  it("normalizes custom angles while preserving the positive 180-degree endpoint", () => {
    expect(normalizeRotation(392.5)).toBe(32.5); expect(normalizeRotation(-392.5)).toBe(-32.5);
    expect(normalizeRotation(180)).toBe(180); expect(normalizeRotation(-180)).toBe(-180);
    expect(() => normalizeRotation(NaN)).toThrow();
  });
  it("uses the same bounded filter expression for preview and export", () => {
    expect(imageFilter({ brightness: 80, contrast: 120, saturation: 50, grayscale: true })).toBe("brightness(80%) contrast(120%) saturate(50%) grayscale(1)");
    expect(() => imageFilter({ brightness: 201 })).toThrow();
    expect(() => imageFilter({ contrast: NaN })).toThrow();
  });
  it("validates output dimensions and memory budgets before rendering", () => {
    expect(exportDimensions(300, 120)).toEqual({ width: 300, height: 120 });
    for (const [w,h] of [[0,1],[1.5,2],[8001,1],[5000,5000]]) expect(() => exportDimensions(w!,h!)).toThrow();
  });
});
