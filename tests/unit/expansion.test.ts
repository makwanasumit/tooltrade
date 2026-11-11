// @vitest-environment node
import { describe, expect, it } from "vitest";
import JSZip from "jszip";
import { PDFDocument } from "pdf-lib";
import { parseCsv, csvToJson, jsonToCsv } from "@/features/expansion/csvEngine";
import { jsonDiff, strictJson, textDiff } from "@/features/expansion/diffEngine";
import { timestampToMs, wallTimeToMs, zonedParts } from "@/features/expansion/timezoneEngine";
import { cleanMetadata, imageSegments, readExif } from "@/features/expansion/metadataEngine";
import { readDocumentXml, validateDocxArchive } from "@/features/expansion/documentEngine";
import { hashFile, compareHash, normalizeExpectedHash } from "@/features/expansion/hashEngine";
import { extractPdfPages } from "@/features/pdf-tools/pdfProcessor";
import { cleanupText } from "@/features/text-tools/wordCounterEngine";
import { sanitizeAnalyticsPayload } from "@/lib/analytics/tracker";
import { cropBounds, type CropOptions } from "@/features/expansion/imageEngine";
describe("loss-aware data conversion", () => {
    it("parses escaped quotes, embedded newlines, BOM and leading zeros", () => {
        expect(csvToJson('\uFEFFid,name\r\n00123,"a,b"\r\n2,"line\n""quoted"""', ",", true)).toEqual([{ id: "00123", name: "a,b" }, { id: "2", name: 'line\n"quoted"' }]);
        expect(parseCsv("a\tb\n1\t2", "\t")).toEqual([["a", "b"], ["1", "2"]]);
    });
    it("refuses ambiguous CSV without losing values", () => {
        expect(() => csvToJson("a,a\n1,2", ",", true)).toThrow("unique");
        expect(() => parseCsv('a,b\n"unfinished', ",")).toThrow("Unclosed");
        expect(() => parseCsv("a,b\n1", ",")).toThrow("column");
        expect(() => parseCsv('"a"oops', ",")).toThrow("closing");
    });
    it("quotes and optionally escapes CSV formulas", () => {
        expect(jsonToCsv('[{"id":"00123","x":"=A1"}]', ",", true)).toBe("id,x\r\n00123,'=A1");
        expect(() => jsonToCsv('[{"nested":{}}]', ",", false)).toThrow("Nested");
    });
});
describe("comparison semantics", () => {
    it("ignores JSON key order, preserves arrays, distinguishes null/missing and escapes pointers", () => {
        expect(jsonDiff(strictJson('{"a":1,"b":2}'), strictJson('{"b":2,"a":1}'))).toEqual([]);
        expect(jsonDiff({ "a/b": null }, {})).toEqual([{ kind: "removed", path: "/a~1b", before: null }]);
        expect(jsonDiff([1, 2], [2, 1])).toHaveLength(2);
        expect(strictJson('true')).toBe(true);
        expect(strictJson('{"flag":false,"n":null}')).toEqual({ flag: false, n: null });
    });
    it("rejects duplicate keys, unsafe integers, invalid syntax and deep structures", () => {
        expect(() => strictJson('{"a":1,"a":2}')).toThrow("Duplicate");
        expect(() => strictJson('{"n":9007199254740993}')).toThrow("precision");
        expect(() => strictJson('{"flag":false,"a":1,"a":2}')).toThrow("Duplicate");
        expect(() => strictJson('{"n":1e999}')).toThrow("precision");
        expect(() => strictJson('{"a":}')).toThrow();
    });
    it("shows line edits and enforces a complexity budget", () => {
        expect(textDiff("a\nb", "a\nc", false)).toContainEqual({ kind: "added", text: "c" });
        expect(textDiff(" a ", "a", true)).toEqual([{ kind: "same", text: " a " }]);
        expect(() => textDiff("a\n".repeat(1100), "b\n".repeat(1100), false)).toThrow("million");
    });
});
describe("time zones", () => {
    it("converts epoch, negative timestamps and quarter-hour zones", () => {
        expect(timestampToMs("0", "seconds")).toBe(0);
        expect(timestampToMs("-1", "seconds")).toBe(-1000);
        expect(zonedParts(0, "Asia/Kathmandu")).toBe("1970-01-01T05:30:00");
        expect(wallTimeToMs("2026-01-01T00:00", "Asia/Kathmandu", "reject")).toBe(Date.parse("2025-12-31T18:15:00Z"));
        expect(() => timestampToMs("1.5", "seconds")).toThrow();
    });
    it("rejects invalid dates and gaps, requires repeated-time choice", () => {
        expect(() => wallTimeToMs("2026-02-30T12:00", "UTC", "reject")).toThrow("Invalid");
        expect(() => wallTimeToMs("2026-03-08T02:30", "America/New_York", "reject")).toThrow("does not exist");
        expect(() => wallTimeToMs("2026-11-01T01:30", "America/New_York", "reject")).toThrow("twice");
        expect(wallTimeToMs("2026-11-01T01:30", "America/New_York", "later") - wallTimeToMs("2026-11-01T01:30", "America/New_York", "earlier")).toBe(3600000);
    });
});
describe("files and privacy", () => {
    it("streams deflated DOCX XML and enforces actual expansion size", async () => {
        const zip = new JSZip(); zip.file("word/document.xml", "<document>synthetic</document>");
        const bytes = await zip.generateAsync({ type: "uint8array", compression: "DEFLATE" });
        const entry = validateDocxArchive(bytes)!;
        const file = new Blob([new Uint8Array(bytes)]);
        expect(await readDocumentXml(file, entry)).toBe("<document>synthetic</document>");
        await expect(readDocumentXml(file, { ...entry, size: 1 })).rejects.toThrow("expanded size");
    });
    it("refuses to strip EXIF orientation from a rotated JPEG", () => {
        const tiff = [73,73,42,0,8,0,0,0,1,0,18,1,3,0,1,0,0,0,6,0,0,0,0,0,0,0];
        const bytes = new Uint8Array([255,216,255,225,0,34,69,120,105,102,0,0,...tiff,255,217]);
        expect(readExif(bytes.subarray(0, bytes.length - 2), 6).Orientation).toBe(6);
        expect(() => cleanMetadata(bytes, "jpeg")).toThrow("orientation");
    });

    it("removes JPEG comments without touching image bytes and rejects malformed containers", () => {
        const bytes = new Uint8Array([255, 216, 255, 254, 0, 6, 116, 101, 115, 116, 255, 218, 0, 2, 1, 2, 3, 255, 217]);
        expect(cleanMetadata(bytes, "jpeg").output).toEqual(new Uint8Array([255, 216, 255, 218, 0, 2, 1, 2, 3, 255, 217]));
        expect(() => imageSegments(new Uint8Array([255, 216, 255, 254, 255, 255]), "jpeg")).toThrow();
        expect(() => readExif(new Uint8Array(8), 0)).toThrow();
    });
    it("blocks provenance stripping", () => {
        expect(() => cleanMetadata(new Uint8Array([255, 216, 255, 235, 0, 2, 255, 217]), "jpeg")).toThrow("Provenance");
    });
    it("validates archive expansion limits before opening entries", async () => {
        const zip = new JSZip();
        zip.file("word/document.xml", "<test/>");
        const bytes = await zip.generateAsync({ type: "uint8array" });
        expect(() => validateDocxArchive(bytes)).not.toThrow();
        expect(() => validateDocxArchive(new Uint8Array(10))).toThrow();
    });
    it("matches SHA-256 vectors, including an empty file", async () => {
        expect(await hashFile(new Blob([]))).toBe("e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855");
        const digest = await hashFile(new Blob(["abc"]));
        expect(digest).toBe("ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad");
        expect(compareHash(digest, digest.toUpperCase())).toBe(true);
        expect(() => compareHash(digest, "abc")).toThrow();
    });
    it("rotates and reorders PDF pages in combined and separate exports", async () => {
        const doc = await PDFDocument.create();
        doc.addPage([100, 200]);
        doc.addPage([300, 400]);
        const input = new Uint8Array(await doc.save()).buffer;
        const result = await extractPdfPages(input, "test.pdf", [2, 1], false, { 2: 90 });
        const output = await PDFDocument.load(new Uint8Array(await result.blob.arrayBuffer()));
        expect(output.getPage(0).getSize()).toEqual({ width: 300, height: 400 });
        expect(output.getPage(0).getRotation().angle).toBe(90);
        const separate = await extractPdfPages(input, "test.pdf", [1, 2], true, { 2: 180 });
        const zip = await JSZip.loadAsync(await separate.blob.arrayBuffer());
        const file = await zip.file("test-02-page-2.pdf")!.async("uint8array");
        expect((await PDFDocument.load(file)).getPage(0).getRotation().angle).toBe(180);
    });
    it("enforces crop geometry and preserves line endings during cleanup", () => {
        const options: CropOptions = { x: 0, y: 0, width: 100, height: 200, rotation: 90, flipX: false, flipY: false, format: "image/png", background: "#fff" };
        expect(cropBounds(100, 200, options)).toMatchObject({ width: 200, height: 100 });
        expect(() => cropBounds(100, 200, { ...options, x: 1 })).toThrow();
        expect(cleanupText("A\r\na\r\nB", "deduplicate", "en", false)).toBe("A\r\nB");
        expect(cleanupText("i", "upper", "tr", true)).toBe("İ");
    });
    it("drops unknown or nested analytics fields", () => {
        expect(sanitizeAnalyticsPayload({ tool_id: "x", content: "private", arbitrary: "secret", input: { text: "private" }, output_format: "txt" })).toEqual({ tool_id: "x", output_format: "txt" });
    });
});
describe("expected checksum input", () => {
    const digest = "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad";
    it("accepts bare, prefixed and sha256sum-style values", () => {
        expect(normalizeExpectedHash(` ${digest.toUpperCase()} `)).toBe(digest);
        expect(normalizeExpectedHash(`sha256:${digest}`)).toBe(digest);
        expect(normalizeExpectedHash(`${digest}  abc.txt`)).toBe(digest);
        expect(normalizeExpectedHash(`${digest} *abc.txt`)).toBe(digest);
        expect(compareHash(digest, `SHA256=${digest}`)).toBe(true);
    });
    it("rejects partial or malformed digests", () => {
        expect(() => normalizeExpectedHash(digest.slice(1))).toThrow("64 hexadecimal");
        expect(() => normalizeExpectedHash(`${digest}00`)).toThrow("64 hexadecimal");
        expect(() => normalizeExpectedHash("zzz")).toThrow("64 hexadecimal");
    });
});
