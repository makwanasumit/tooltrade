import { bitmap, canvasBlob, checkAbort, MB, requireKind, type ToolOutput } from "./core";
interface VendorGlobals {
    jsQR?: (data: Uint8ClampedArray, width: number, height: number) => {
        data: string;
    } | null;
    HeicTo?: (options: {
        blob: Blob;
        type: string;
        quality: number;
    }) => Promise<Blob>;

}
const globals = () => window as unknown as VendorGlobals;
const scripts = new Map<string, Promise<void>>();
export function loadLocalScript(src: string) {
    if (!src.startsWith("/vendor/"))
        throw new Error("Only local vendor assets are permitted.");
    let promise = scripts.get(src);
    if (!promise) {
        promise = new Promise<void>((resolve, reject) => {
            const script = document.createElement("script");
            script.src = src;
            script.async = true;
            script.onload = () => resolve();
            script.onerror = () => { scripts.delete(src); script.remove(); reject(new Error("The local decoder assets are not installed. This tool is awaiting setup and verification.")); };
            document.head.appendChild(script);
        });
        scripts.set(src, promise);
    }
    return promise;
}
export function classifyQr(text: string) {
    if (/^WIFI:/i.test(text))
        return "Wi-Fi configuration";
    if (/^BEGIN:VCARD/i.test(text))
        return "Contact card";
    try {
        const url = new URL(text);
        if (["https:", "http:"].includes(url.protocol))
            return `URL · ${url.hostname}`;
    }
    catch { /* plain payload */ }
    return "Text or other payload";
}
export async function readQr(file: Blob, signal?: AbortSignal): Promise<ToolOutput> {
    await requireKind(file, ["jpeg", "png", "webp"], 20 * MB);
    await loadLocalScript("/vendor/qr/jsQR.js");
    checkAbort(signal);
    const image = await bitmap(file), canvas = document.createElement("canvas");
    try {
        canvas.width = image.width;
        canvas.height = image.height;
        const ctx = canvas.getContext("2d", { willReadFrequently: true });
        if (!ctx)
            throw new Error("Canvas unavailable.");
        ctx.drawImage(image, 0, 0);
        const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const code = globals().jsQR?.(pixels.data, canvas.width, canvas.height);
        checkAbort(signal);
        if (!code)
            throw new Error("No readable QR code found. Try a sharper, higher-contrast image containing one code.");
        return { text: code.data, notes: [classifyQr(code.data), "Decoded content is not a trust verdict. Links are not opened automatically; inspect the destination before opening it."] };
    }
    finally {
        image.close();
        canvas.width = canvas.height = 0;
    }
}
export async function convertHeic(file: Blob, format: string, quality: number, signal?: AbortSignal): Promise<ToolOutput> {
    await requireKind(file, ["heic"], 20 * MB);
    await loadLocalScript("/vendor/heic/heic-to.js");
    checkAbort(signal);
    const converter = globals().HeicTo;
    if (!converter)
        throw new Error("HEIC decoder API unavailable.");
    const converted = await converter({ blob: file, type: format, quality });
    checkAbort(signal);
    // Check decoded dimensions and re-encode with our bounded common canvas path.
    const image = await bitmap(converted), canvas = document.createElement("canvas");
    try {
        canvas.width = image.width;
        canvas.height = image.height;
        const ctx = canvas.getContext("2d");
        if (!ctx)
            throw new Error("Canvas unavailable.");
        ctx.fillStyle = "#fff";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(image, 0, 0);
        const blob = await canvasBlob(canvas, format, quality);
        checkAbort(signal);
        return { files: [{ name: `converted.${format === "image/png" ? "png" : "jpg"}`, blob }], notes: ["Primary still image only. Metadata, HDR, depth and auxiliary images are not retained; appearance may change."] };
    }
    finally {
        image.close();
        canvas.width = canvas.height = 0;
    }
}
