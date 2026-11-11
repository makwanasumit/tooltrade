import { MB, checkAbort, requireKind, type ToolOutput } from "./core";
import { pdfToText } from "./pdfEngine";
interface DocumentEntry { offset: number; compressed: number; size: number; method: number }
/** Inspect the directory first; only document.xml is subsequently streamed with a hard output cap. */
export function validateDocxArchive(bytes: Uint8Array) {
    const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    let end = -1;
    for (let i = bytes.length - 22; i >= Math.max(0, bytes.length - 65557); i--)
        if (view.getUint32(i, true) === 0x06054b50) {
            end = i;
            break;
        }
    if (end < 0)
        throw new Error("Invalid ZIP directory.");
    const count = view.getUint16(end + 10, true), start = view.getUint32(end + 16, true);
    if (!count || count > 2000 || view.getUint16(end + 4, true) || view.getUint16(end + 6, true))
        throw new Error("Unsupported ZIP archive (entry count, ZIP64, or multipart).");
    let p = start, expanded = 0;
    let documentEntry: DocumentEntry | undefined;
    for (let n = 0; n < count; n++) {
        if (p + 46 > end || view.getUint32(p, true) !== 0x02014b50)
            throw new Error("Invalid ZIP entry.");
        const size = view.getUint32(p + 24, true);
        expanded += size;
        if (size > 10 * MB || expanded > 40 * MB)
            throw new Error("Archive exceeds expanded size limits (10 MB per entry / 40 MB total).");
        if (view.getUint16(p + 8, true) & 1)
            throw new Error("Encrypted archives are unsupported.");
        const filenameLength = view.getUint16(p + 28, true);
        const entryEnd = p + 46 + filenameLength + view.getUint16(p + 30, true) + view.getUint16(p + 32, true);
        if (entryEnd > end) throw new Error("Invalid ZIP directory length.");
        const filename = new TextDecoder().decode(bytes.subarray(p + 46, p + 46 + filenameLength));
        if (filename === "word/document.xml") {
            if (documentEntry) throw new Error("Duplicate document.xml entries are unsupported.");
            const local = view.getUint32(p + 42, true);
            if (local + 30 > start || view.getUint32(local, true) !== 0x04034b50) throw new Error("Invalid ZIP local header.");
            const offset = local + 30 + view.getUint16(local + 26, true) + view.getUint16(local + 28, true);
            const compressed = view.getUint32(p + 20, true);
            if (offset + compressed > start) throw new Error("Invalid compressed data bounds.");
            documentEntry = { offset, compressed, size, method: view.getUint16(p + 10, true) };
        }
        p = entryEnd;
    }
    return documentEntry;
}
export async function readDocumentXml(file: Blob, entry: DocumentEntry, signal?: AbortSignal) {
    let stream = file.slice(entry.offset, entry.offset + entry.compressed).stream();
    if (entry.method === 8) stream = stream.pipeThrough(new DecompressionStream("deflate-raw"), { signal });
    else if (entry.method !== 0) throw new Error("Unsupported DOCX compression method.");
    const reader = stream.getReader();
    const chunks: Uint8Array[] = []; let size = 0;
    const abort = () => { void reader.cancel(); };
    signal?.addEventListener("abort", abort, { once: true });
    try {
        for (;;) {
            checkAbort(signal);
            const next = await reader.read();
            if (next.done) break;
            size += next.value.length;
            if (size > entry.size || size > 10 * MB) throw new Error("Document XML exceeds its declared or supported expanded size.");
            chunks.push(next.value);
        }
        checkAbort(signal);
        if (size !== entry.size) throw new Error("Document XML size does not match the archive directory.");
        const bytes = new Uint8Array(size); let p = 0;
        for (const chunk of chunks) { bytes.set(chunk, p); p += chunk.length; }
        return new TextDecoder("utf-8", { fatal: true }).decode(bytes);
    } finally { signal?.removeEventListener("abort", abort); await reader.cancel(); reader.releaseLock(); }
}
const escapeMd = (text: string) => text.replace(/([\\`*_{}\[\]<>#|])/g, "\\$1");
export async function documentToMarkdown(file: Blob, signal?: AbortSignal): Promise<ToolOutput> {
    const kind = await requireKind(file, ["pdf", "docx"], 20 * MB);
    if (kind === "pdf") {
        const result = await pdfToText(file, "", true, signal);
        return { ...result, notes: [...result.notes ?? [], "PDF output preserves text and page markers; headings and tables are not inferred."] };
    }
    const buffer = await file.arrayBuffer();
    const entry = validateDocxArchive(new Uint8Array(buffer));
    checkAbort(signal);
    if (!entry) throw new Error("This ZIP is not a DOCX document.");
    const source = await readDocumentXml(file, entry, signal);
    if (/<!DOCTYPE|<!ENTITY/i.test(source)) throw new Error("Document XML declarations are unsupported.");
    const xml = new DOMParser().parseFromString(source, "application/xml");
    if (xml.getElementsByTagName("parsererror").length)
        throw new Error("Malformed document XML.");
    const body = xml.getElementsByTagNameNS("*", "body")[0];
    if (!body)
        throw new Error("Document body missing.");
    const notes = ["Formatting is approximate. Images, equations, footnotes, and text boxes are omitted; review against your original.", "Hyperlink labels are retained as text; external resources are never loaded."];
    // Walk runs in document order so tabs and line breaks keep words apart.
    const runText = (el: Element, lineBreak: string): string => {
        let out = "";
        for (const node of Array.from(el.getElementsByTagNameNS("*", "*"))) {
            if (node.localName === "t") out += escapeMd(node.textContent ?? "");
            else if (node.localName === "tab" && node.parentElement?.localName === "r") out += " ";
            else if ((node.localName === "br" || node.localName === "cr") && node.parentElement?.localName === "r") out += lineBreak;
        }
        return out;
    };
    const attr = (el: Element | undefined, name: string) => el?.getAttribute(`w:${name}`) ?? "";
    const blocks = Array.from(body.children).map(el => {
        if (el.localName === "p") {
            const styleName = attr(el.getElementsByTagNameNS("*", "pStyle")[0], "val");
            const heading = /^title$/i.test(styleName) ? ["", "1"] : /heading\s*([1-6])/i.exec(styleName);
            const numbering = el.getElementsByTagNameNS("*", "numPr")[0];
            const level = Math.min(8, Number(attr(numbering?.getElementsByTagNameNS("*", "ilvl")[0], "val")) || 0);
            if (numbering)
                notes.push("Lists use bullet markers; original numbering may differ.");
            const content = runText(el, heading ? " " : "  \n").trim();
            if (!content) return "";
            return `${heading ? "#".repeat(Number(heading[1])) + " " : numbering ? "  ".repeat(level) + "- " : ""}${content}`;
        }
        if (el.localName === "tbl") {
            if (el.getElementsByTagNameNS("*", "gridSpan").length || el.getElementsByTagNameNS("*", "vMerge").length)
                notes.push("Merged table cells cannot be represented exactly in Markdown.");
            const rows = Array.from(el.children).filter(child => child.localName === "tr").map(row => Array.from(row.children).filter(child => child.localName === "tc").map(cell => Array.from(cell.children).filter(child => child.localName === "p").map(p => runText(p, " ").trim()).filter(Boolean).join("<br>")));
            const width = Math.max(0, ...rows.map(row => row.length));
            const line = (row: string[]) => "| " + Array.from({ length: width }, (_, i) => row[i] ?? "").join(" | ") + " |";
            return rows.length ? [line(rows[0]!), line(Array(width).fill("---")), ...rows.slice(1).map(line)].join("\n") : "";
        }
        return "";
    });
    checkAbort(signal);
    return { text: blocks.filter(Boolean).join("\n\n"), notes: [...new Set(notes)] };
}
