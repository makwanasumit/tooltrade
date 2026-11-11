import { bitmap, checkAbort, MB, requireKind, type ToolOutput } from "./core";
export interface OcrResult { text: string; confidence: number }
interface EngineWorker {
  recognize(file: Blob): Promise<{ data: { text: string; confidence: number } }>;
  terminate(): Promise<unknown>;
}
export interface TesseractGlobal {
  createWorker(language: string, oem: number, options: Record<string, unknown>): Promise<EngineWorker>;
}
const ASSET_BASE = "/vendor/ocr/";
let loading: Promise<TesseractGlobal> | null = null;

/**
 * Loads the self-hosted Tesseract.js bundle once. The engine's own worker is spawned from the page:
 * spawning it from inside another worker (a nested worker) fails to load in some Chromium builds.
 */
export function loadTesseract(): Promise<TesseractGlobal> {
  const existing = (window as unknown as { Tesseract?: TesseractGlobal }).Tesseract;
  if (existing) return Promise.resolve(existing);
  loading ??= new Promise<TesseractGlobal>((resolve, reject) => {
    const script = document.createElement("script");
    script.src = `${ASSET_BASE}tesseract.min.js`;
    script.async = true;
    script.onload = () => {
      const engine = (window as unknown as { Tesseract?: TesseractGlobal }).Tesseract;
      if (engine) resolve(engine); else reject(new Error("Local OCR assets are missing."));
    };
    script.onerror = () => { script.remove(); reject(new Error("The local OCR engine could not be loaded. Reload the page and try again.")); };
    document.head.appendChild(script);
  }).catch(error => { loading = null; throw error; });
  return loading;
}

const message = (error: unknown) => error instanceof Error ? error.message : typeof error === "string" && error && error !== "undefined" ? error : "";

export async function recognizeImage(file: Blob, signal: AbortSignal, progress: (message: string) => void): Promise<ToolOutput> {
  await requireKind(file, ["jpeg", "png", "webp"], 15 * MB);
  const image = await bitmap(file); image.close(); checkAbort(signal);
  progress("Loading the local OCR engine…");
  const engine = await loadTesseract(); checkAbort(signal);
  const base = new URL(ASSET_BASE, window.location.origin).href;
  const result = await new Promise<OcrResult>((resolve, reject) => {
    let worker: EngineWorker | undefined, settled = false;
    const finish = () => {
      settled = true; clearTimeout(timeout); signal.removeEventListener("abort", abort);
      void worker?.terminate().catch(() => undefined);
    };
    const fail = (error: unknown) => { if (settled) return; finish(); reject(new Error(message(error) || "Text recognition failed. Reload the page and try again.")); };
    const abort = () => { if (settled) return; finish(); reject(new DOMException("OCR cancelled.", "AbortError")); };
    const timeout = setTimeout(() => fail("OCR took too long. Try a smaller, sharper image."), 180_000);
    signal.addEventListener("abort", abort, { once: true });
    void (async () => {
      try {
        worker = await engine.createWorker("eng", 1, {
          workerPath: `${base}worker.min.js`, corePath: `${base}core`, langPath: `${base}lang`,
          workerBlobURL: false, gzip: true, cacheMethod: "none",
          logger: (event: { status?: string; progress?: number }) => { if (!settled) progress(`${event.status ?? "Recognizing text"} · ${Math.round((event.progress ?? 0) * 100)}%`); },
          errorHandler: fail,
        });
        if (settled) { void worker.terminate().catch(() => undefined); return; }
        const { data } = await worker.recognize(file);
        if (settled) return;
        finish(); resolve({ text: data.text, confidence: data.confidence });
      } catch (error) { fail(error); }
    })();
  });
  checkAbort(signal);
  if (!Number.isFinite(result.confidence) || result.text.length > 2_000_000) throw new Error("OCR returned an unsupported result.");
  return { text: result.text, notes: [
    `Recognition confidence: ${Math.round(result.confidence)} / 100 (an engine score, not a guarantee).`,
    ...(result.text.trim() ? [] : ["No readable text was found. Try a clearer image with larger printed text."]),
    "Check the recognized text against your image. Printed English is supported; handwriting, tables, and complex layouts may be inaccurate.",
  ] };
}
