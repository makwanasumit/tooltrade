import { describe, expect, it } from "vitest";
import { EXAM_SPECS, getExamSpec } from "@/lib/content/exam-specs";
import { padJpegToMinBytes } from "@/lib/file-processing/jpegPadding";

/** A minimal JPEG-shaped byte stream: SOI, one APP0 segment, EOI. */
function fakeJpeg(extra = 10) {
  return new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0x00, 2 + extra, ...new Array(extra).fill(0x41), 0xff, 0xd9]);
}
function segments(bytes: Uint8Array) {
  const found: { marker: number; length: number }[] = [];
  let p = 2;
  while (p < bytes.length && bytes[p] === 0xff && bytes[p + 1] !== 0xd9) {
    const length = (bytes[p + 2]! << 8) | bytes[p + 3]!;
    found.push({ marker: bytes[p + 1]!, length });
    p += 2 + length;
  }
  return { found, end: p };
}

describe("JPEG minimum-size padding", () => {
  it("reaches the minimum with valid comment segments and keeps the original segments intact", () => {
    const source = fakeJpeg();
    for (const min of [source.length + 1, source.length + 5, 20 * 1024, 150 * 1024]) {
      const padded = padJpegToMinBytes(source, min);
      expect(padded.length).toBeGreaterThanOrEqual(min);
      expect(padded.length - min).toBeLessThan(10);
      expect([...padded.subarray(0, 2)]).toEqual([0xff, 0xd8]);
      const { found, end } = segments(padded);
      expect(found.filter(s => s.marker === 0xfe).every(s => s.length >= 3 && s.length <= 65535)).toBe(true);
      expect(found.at(-1)).toEqual({ marker: 0xe0, length: 12 });
      expect([...padded.subarray(end)]).toEqual([0xff, 0xd9]);
    }
  });
  it("leaves files that already meet the minimum unchanged and rejects non-JPEG input", () => {
    const source = fakeJpeg();
    expect(padJpegToMinBytes(source, 4)).toBe(source);
    expect(() => padJpegToMinBytes(new Uint8Array([0x89, 0x50, 0x4e, 0x47]), 100)).toThrow("JPEG");
  });
});

describe("exam size data", () => {
  it("has sourced, dated, internally consistent presets", () => {
    expect(EXAM_SPECS.map(s => s.slug)).toEqual(["ibps", "ssc", "ugc-net-csir-net"]);
    for (const spec of EXAM_SPECS) {
      expect(spec.reviewedAt).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(spec.sources.length).toBeGreaterThan(0);
      for (const source of spec.sources) expect(new URL(source.url).hostname).toMatch(/(^|\.)(ibps\.in|ssc\.gov\.in|nta\.ac\.in)$/);
      expect(spec.title.length).toBeLessThanOrEqual(66);
      expect(spec.metaDescription.length).toBeLessThanOrEqual(165);
      for (const preset of spec.presets) {
        expect(preset.minKb).toBeLessThan(preset.maxKb);
        expect(preset.rules.length).toBeGreaterThan(0);
      }
    }
  });
  it("matches the official figures", () => {
    const ibps = getExamSpec("ibps")!.presets;
    expect(ibps.map(p => [p.id, p.width, p.height, p.minKb, p.maxKb])).toEqual([
      ["photo", 200, 230, 20, 50], ["signature", 140, 60, 10, 20], ["thumb", 240, 240, 20, 50], ["declaration", 800, 400, 50, 100],
    ]);
    const ssc = getExamSpec("ssc")!;
    expect(ssc.presets.map(p => [p.id, p.minKb, p.maxKb])).toEqual([["signature", 10, 20]]);
    expect(ssc.livePhoto).toMatch(/do not upload a photograph/i);
    expect(getExamSpec("ugc-net-csir-net")!.presets.map(p => [p.id, p.minKb, p.maxKb])).toEqual([["photo", 10, 200], ["signature", 4, 30]]);
  });
});
