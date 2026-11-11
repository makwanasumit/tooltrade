import { detectBinarySignature } from "@/lib/file-processing/signatures";
export const MB = 1024 * 1024;
export function requireSize(file: Blob, max = 25 * MB) {
    if (file.size > max)
        throw new Error(`File exceeds the ${max / MB} MB limit.`);
}
export async function requireKind(file: Blob, kinds: string[], max = 25 * MB) {
    requireSize(file, max);
    const kind = detectBinarySignature(new Uint8Array(await file.slice(0, 512).arrayBuffer()));
    if (!kinds.includes(kind))
        throw new Error(`Unsupported file content (${kind}).`);
    return kind;
}
export function checkAbort(signal?: AbortSignal) {
    if (signal?.aborted)
        throw new DOMException("Processing cancelled.", "AbortError");
}
export async function yieldTask(signal?: AbortSignal) {
    await new Promise<void>((resolve) => setTimeout(resolve, 0));
    checkAbort(signal);
}
export function textLimit(value: string, max = 500000) {
    if (value.length > max)
        throw new Error(`Input exceeds ${max.toLocaleString()} characters.`);
}
export async function bitmap(file: Blob, maxPixels = 16000000) {
    const image = await createImageBitmap(file, { imageOrientation: "from-image" });
    if (image.width * image.height > maxPixels) {
        image.close();
        throw new Error("Image exceeds 16 million decoded pixels.");
    }
    return image;
}
export function canvasBlob(canvas: HTMLCanvasElement, type = "image/png", quality = 0.9) {
    return new Promise<Blob>((resolve, reject) => canvas.toBlob((blob) => blob ? resolve(blob) : reject(new Error("Image export failed.")), type, quality));
}
export interface ToolOutput {
    text?: string;
    files?: {
        name: string;
        blob: Blob;
    }[];
    notes?: string[];
    /** Prominent pass/fail summary, e.g. checksum comparisons. */
    verdict?: {
        ok: boolean;
        lines: string[];
    };
}
