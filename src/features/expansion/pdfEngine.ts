import JSZip from "jszip";
import type { PDFDocumentProxy } from "pdfjs-dist";
import { canvasBlob, checkAbort, requireKind, yieldTask, type ToolOutput, MB } from "./core";
import { parsePageRangeExpression } from "@/features/pdf-tools/pdfProcessor";
class OutputLimitError extends Error {}
export async function openPdf(file: Blob, signal?: AbortSignal) {
    await requireKind(file, ["pdf"], 50 * MB);
    checkAbort(signal);
    const pdfjs = await import("pdfjs-dist");
    pdfjs.GlobalWorkerOptions.workerSrc = "/workers/pdf.worker.min.mjs";
    const task = pdfjs.getDocument({ data: new Uint8Array(await file.arrayBuffer()) });
    const abort = () => { void task.destroy(); };
    signal?.addEventListener("abort", abort, { once: true });
    try {
        const doc = await task.promise;
        checkAbort(signal);
        return { doc, close: async () => { signal?.removeEventListener("abort", abort); await task.destroy(); } };
    }
    catch (error) {
        signal?.removeEventListener("abort", abort);
        await task.destroy();
        checkAbort(signal);
        throw error;
    }
}
export function selectedPages(expression: string, count: number, max: number) {
    const parsed = parsePageRangeExpression(expression.trim() || `1-${count}`, count);
    if (!parsed.valid)
        throw new Error(parsed.error);
    const pages = [...new Set(parsed.groups.flatMap(g => g.pages))];
    if (!pages.length || pages.length > max)
        throw new Error(`Select 1–${max} pages.`);
    return pages;
}
export async function pageText(doc: PDFDocumentProxy, pageNumber: number) {
    const page = await doc.getPage(pageNumber);
    try {
        const content = await page.getTextContent();
        let previousY: number | undefined;
        return content.items.map(item => {
            if (!("str" in item))
                return "";
            const y = item.transform[5];
            const newline = previousY !== undefined && Math.abs(y - previousY) > 3;
            previousY = y;
            return `${newline ? "\n" : ""}${item.str}${item.hasEOL ? "\n" : " "}`;
        }).join("").replace(/ +\n/g, "\n").trim();
    }
    finally {
        page.cleanup();
    }
}
export async function pdfToText(file: Blob, ranges: string, separator: boolean, signal?: AbortSignal, progress?: (value: string) => void): Promise<ToolOutput> {
    const session = await openPdf(file, signal);
    try {
        const pages = selectedPages(ranges, session.doc.numPages, 200), results: string[] = [], notes: string[] = [];
        for (const n of pages) {
            await yieldTask(signal);
            progress?.(`Reading page ${n}…`);
            const text = await pageText(session.doc, n);
            if (!text)
                notes.push(`Page ${n}: no selectable text; OCR may be needed.`);
            results.push(`${separator ? `--- Page ${n} ---\n` : ""}${text}`);
            if (results.reduce((sum, t) => sum + t.length, 0) > 2000000)
                throw new Error("Extracted text exceeds two million characters.");
        }
        checkAbort(signal);
        return { text: results.join("\n\n"), notes: ["Reading order is heuristic. Check tables and multiple columns against the original.", ...notes] };
    }
    finally {
        await session.close();
    }
}
export async function pdfToImages(file: Blob, ranges: string, format: string, dpi: number, quality: number, signal?: AbortSignal, progress?: (value: string) => void): Promise<ToolOutput> {
    if (!Number.isFinite(dpi) || dpi < 36 || dpi > 300)
        throw new Error("DPI must be between 36 and 300.");
    if (!Number.isFinite(quality) || quality < 0.1 || quality > 1) throw new Error("JPEG quality must be between 0.1 and 1.");
    const session = await openPdf(file, signal);
    const files: {
        name: string;
        blob: Blob;
    }[] = [], notes: string[] = [];
    let totalBytes = 0;
    try {
        const pages = selectedPages(ranges, session.doc.numPages, 100);
        for (const n of pages) {
            await yieldTask(signal);
            progress?.(`Rendering page ${n} (${files.length + 1}/${pages.length})…`);
            const page = await session.doc.getPage(n), canvas = document.createElement("canvas");
            try {
                const viewport = page.getViewport({ scale: dpi / 72 });
                if (viewport.width * viewport.height > 16000000)
                    throw new Error("Page exceeds 16 million pixels. Lower the DPI.");
                canvas.width = Math.ceil(viewport.width);
                canvas.height = Math.ceil(viewport.height);
                const ctx = canvas.getContext("2d");
                if (!ctx)
                    throw new Error("Canvas unavailable.");
                const render = page.render({ canvas, canvasContext: ctx, viewport, background: "rgb(255,255,255)" });
                const abort = () => render.cancel();
                signal?.addEventListener("abort", abort, { once: true });
                try {
                    await render.promise;
                }
                finally {
                    signal?.removeEventListener("abort", abort);
                }
                checkAbort(signal);
                const blob = await canvasBlob(canvas, format, quality);
                if (totalBytes + blob.size > 100 * MB)
                    throw new OutputLimitError("Combined output reached the 100 MB limit. Select fewer pages or lower the DPI.");
                totalBytes += blob.size;
                files.push({ name: `page-${String(n).padStart(3, "0")}.${format === "image/jpeg" ? "jpg" : "png"}`, blob });
            }
            catch (error) {
                checkAbort(signal);
                if (error instanceof OutputLimitError) {
                    notes.push(`${error.message} Exported ${files.length} of ${pages.length} pages.`);
                    break;
                }
                notes.push(`Page ${n}: ${error instanceof Error ? error.message : "render failed"}`);
            }
            finally {
                canvas.width = canvas.height = 0;
                page.cleanup();
            }
        }
        if (!files.length)
            throw new Error(notes.join("\n") || "No pages exported.");
        return { files, notes };
    }
    finally {
        await session.close();
    }
}
export async function zipOutputs(files: {
    name: string;
    blob: Blob;
}[]) {
    const zip = new JSZip();
    for (const file of files)
        zip.file(file.name, await file.blob.arrayBuffer());
    return zip.generateAsync({ type: "blob" });
}
