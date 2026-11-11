import { requireKind, type ToolOutput } from "./core";
export interface Segment {
    name: string;
    start: number;
    end: number;
    removable: boolean;
    dataStart: number;
}
const ascii = (b: Uint8Array, start: number, end: number) => new TextDecoder("latin1").decode(b.subarray(start, end));
export function imageSegments(b: Uint8Array, kind: string): Segment[] {
    const v = new DataView(b.buffer, b.byteOffset, b.byteLength), segments: Segment[] = [];
    if (kind === "jpeg") {
        let p = 2;
        while (p < b.length) {
            if (segments.length > 10000)
                throw new Error("Image contains too many metadata/container blocks.");
            const start = p;
            if (b[p++] !== 255)
                throw new Error("Invalid JPEG marker.");
            while (b[p] === 255)
                p++;
            const marker = b[p++];
            if (marker === undefined)
                throw new Error("Truncated JPEG marker.");
            if (marker === 0xda || marker === 0xd9)
                break;
            if (marker === 1 || (marker >= 0xd0 && marker <= 0xd7))
                continue;
            if (p + 2 > b.length)
                throw new Error("Truncated JPEG segment.");
            const length = v.getUint16(p);
            if (length < 2 || p + length > b.length)
                throw new Error("Invalid JPEG segment length.");
            const name = marker === 0xe1 ? (ascii(b, p + 2, p + 8).startsWith("Exif") ? "EXIF" : "XMP / APP1") : marker === 0xed ? "IPTC / APP13" : marker === 0xfe ? "Comment" : marker === 0xeb ? "Provenance / APP11" : `JPEG marker ${marker.toString(16)}`;
            segments.push({ name, start, end: p + length, removable: [0xe1, 0xed, 0xfe].includes(marker), dataStart: p + 2 });
            p += length;
        }
    }
    else if (kind === "png") {
        let p = 8;
        while (p < b.length) {
            if (segments.length > 10000)
                throw new Error("Image contains too many metadata/container blocks.");
            if (p + 12 > b.length)
                throw new Error("Truncated PNG chunk.");
            const length = v.getUint32(p), name = ascii(b, p + 4, p + 8), end = p + 12 + length;
            if (end > b.length)
                throw new Error("Invalid PNG chunk length.");
            segments.push({ name, start: p, end, removable: ["eXIf", "tEXt", "iTXt", "zTXt", "tIME"].includes(name), dataStart: p + 8 });
            p = end;
            if (name === "IEND")
                break;
        }
    }
    else if (kind === "webp") {
        if (v.getUint32(4, true) + 8 !== b.length)
            throw new Error("Invalid WebP container length.");
        let p = 12;
        while (p < b.length) {
            if (segments.length > 10000)
                throw new Error("Image contains too many metadata/container blocks.");
            if (p + 8 > b.length)
                throw new Error("Truncated WebP chunk.");
            const name = ascii(b, p, p + 4), length = v.getUint32(p + 4, true), end = p + 8 + length + length % 2;
            if (end > b.length)
                throw new Error("Invalid WebP chunk length.");
            segments.push({ name, start: p, end, removable: ["EXIF", "XMP "].includes(name), dataStart: p + 8 });
            p = end;
        }
    }
    else
        throw new Error("Unsupported image format.");
    return segments;
}
export function readExif(b: Uint8Array, offset: number): Record<string, unknown> {
    if (ascii(b, offset, offset + 4) === "Exif")
        offset += 6;
    const data = b.subarray(offset), v = new DataView(data.buffer, data.byteOffset, data.byteLength);
    if (data.length < 8)
        throw new Error("Truncated EXIF.");
    const little = ascii(data, 0, 2) === "II";
    if (!little && ascii(data, 0, 2) !== "MM")
        throw new Error("Invalid EXIF byte order.");
    if (v.getUint16(2, little) !== 42)
        throw new Error("Unsupported EXIF header.");
    const fields: Record<string, unknown> = {}, seen = new Set<number>();
    const names: Record<number, string> = { 0x10f: "Camera make", 0x110: "Camera model", 0x112: "Orientation", 0x131: "Software", 0x132: "Modified", 0x9003: "Taken", 1: "GPS latitude reference", 2: "GPS latitude", 3: "GPS longitude reference", 4: "GPS longitude" };
    function directory(p: number, depth = 0) {
        if (depth > 3 || seen.has(p))
            return;
        seen.add(p);
        if (p + 2 > data.length)
            throw new Error("EXIF directory outside segment.");
        const count = v.getUint16(p, little);
        if (count > 256)
            throw new Error("EXIF directory too large.");
        for (let i = 0; i < count; i++) {
            const q = p + 2 + i * 12;
            if (q + 12 > data.length)
                throw new Error("Truncated EXIF directory.");
            const tag = v.getUint16(q, little), type = v.getUint16(q + 2, little), n = v.getUint32(q + 4, little);
            const size = ({ 1: 1, 2: 1, 3: 2, 4: 4, 5: 8 } as Record<number, number>)[type];
            if (!size || n > 4096)
                continue;
            const start = n * size <= 4 ? q + 8 : v.getUint32(q + 8, little);
            if (start + n * size > data.length)
                throw new Error("EXIF value outside segment.");
            if (tag === 0x8769 || tag === 0x8825) {
                directory(v.getUint32(start, little), depth + 1);
                continue;
            }
            if (!names[tag])
                continue;
            let value: unknown;
            if (type === 2)
                value = ascii(data, start, start + n).replace(/\0+$/, "");
            else
                value = Array.from({ length: n }, (_, j) => type === 3 ? v.getUint16(start + j * 2, little) : type === 4 ? v.getUint32(start + j * 4, little) : type === 5 ? `${v.getUint32(start + j * 8, little)}/${v.getUint32(start + j * 8 + 4, little)}` : data[start + j]);
            fields[names[tag]] = Array.isArray(value) && value.length === 1 ? value[0] : value;
        }
    }
    directory(v.getUint32(4, little));
    return fields;
}
export function inspectMetadata(bytes: Uint8Array, kind: string) {
    const segments = imageSegments(bytes, kind), fields: Record<string, unknown> = {}, notes: string[] = [];
    for (const s of segments)
        if (["EXIF", "eXIf"].includes(s.name)) {
            try {
                Object.assign(fields, readExif(bytes.subarray(0, s.end), s.dataStart));
            }
            catch {
                notes.push("Some EXIF fields could not be parsed; coverage is incomplete.");
            }
        }
    const provenance = segments.some(s => /provenance|caBX|C2PA/i.test(s.name) || /c2pa|contentauthenticity/i.test(ascii(bytes, s.dataStart, Math.min(s.end, s.dataStart + 4096))));
    return { segments, fields, notes, provenance };
}
export function cleanMetadata(bytes: Uint8Array, kind: string) {
    const report = inspectMetadata(bytes, kind);
    if (report.provenance)
        throw new Error("Provenance data detected. Cleaning is disabled to avoid invalidating or removing it.");
    if (report.notes.length)
        throw new Error("Unparsed EXIF prevents verified cleaning. Re-encode using the image converter instead.");
    if (report.fields.Orientation && report.fields.Orientation !== 1)
        throw new Error("This image relies on EXIF orientation. Normalize it with Image Converter first, then inspect again.");
    const removed = report.segments.filter(s => s.removable), chunks: Uint8Array[] = [];
    let cursor = 0;
    for (const segment of removed) {
        chunks.push(bytes.subarray(cursor, segment.start));
        cursor = segment.end;
    }
    chunks.push(bytes.subarray(cursor));
    const output = new Uint8Array(chunks.reduce((size, chunk) => size + chunk.length, 0));
    let p = 0;
    for (const chunk of chunks) {
        output.set(chunk, p);
        p += chunk.length;
    }
    if (kind === "webp") {
        new DataView(output.buffer).setUint32(4, output.length - 8, true);
        const extended = imageSegments(output, kind).find(s => s.name === "VP8X");
        if (extended)
            output[extended.dataStart] = output[extended.dataStart]! & ~(0x08 | 0x04);
    }
    if (imageSegments(output, kind).some(s => s.removable))
        throw new Error("Output verification failed.");
    return { output, removed: removed.map(s => s.name) };
}
export async function metadataTool(file: Blob, clean: boolean): Promise<ToolOutput> {
    const kind = await requireKind(file, ["jpeg", "png", "webp"]), bytes = new Uint8Array(await file.arrayBuffer());
    const report = inspectMetadata(bytes, kind);
    const result: ToolOutput = { text: JSON.stringify({ fields: report.fields, metadataBlocks: report.segments.filter(s => s.removable || /provenance|caBX/i.test(s.name)).map(s => ({ type: s.name, bytes: s.end - s.start })), provenanceDetected: report.provenance }, null, 2), notes: [...report.notes, "Inspection covers known container blocks and selected EXIF fields. Undetected metadata or provenance may remain; no C2PA signature verification is performed."] };
    if (clean) {
        const cleaned = cleanMetadata(bytes, kind);
        result.files = [{ name: `metadata-cleaned.${kind === "jpeg" ? "jpg" : kind}`, blob: new Blob([cleaned.output], { type: `image/${kind}` }) }];
        result.notes!.push(`Removed ${cleaned.removed.length} metadata blocks; rescanned output. Image data and color profile blocks are retained.`);
    }
    return result;
}
