import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { recognizeImage } from "@/features/expansion/ocrEngine";
import { requireKind } from "@/features/expansion/core";
vi.mock("@/features/expansion/core", async importOriginal => {
  const actual = await importOriginal<typeof import("@/features/expansion/core")>();
  return { ...actual, requireKind: vi.fn(async () => "png"), bitmap: vi.fn(async () => ({ close: vi.fn() })) };
});
type Options = { logger: (event: { status?: string; progress?: number }) => void; errorHandler: (error: unknown) => void; workerPath: string; langPath: string };
function engine() {
  const worker = { recognize: vi.fn(), terminate: vi.fn(async () => undefined) };
  let options: Options | undefined, created!: (value: typeof worker) => void, failed!: (error: unknown) => void;
  const createWorker = vi.fn((_language: string, _oem: number, value: Options) => { options = value; return new Promise<typeof worker>((resolve, reject) => { created = resolve; failed = reject; }); });
  return { worker, createWorker, options: () => options!, create: () => created(worker), reject: (error: unknown) => failed(error) };
}
let current: ReturnType<typeof engine>;
beforeEach(() => { current = engine(); vi.stubGlobal("Tesseract", { createWorker: current.createWorker }); });
afterEach(() => { vi.unstubAllGlobals(); vi.clearAllMocks(); });
async function running() {
  const file = new Blob(["synthetic image"]), abort = new AbortController(), progress = vi.fn();
  const result = recognizeImage(file, abort.signal, progress);
  await vi.waitFor(() => expect(current.createWorker).toHaveBeenCalledTimes(1));
  return { file, abort, progress, result };
}
describe("cancellable local OCR", () => {
  it("validates input, uses self-hosted assets, forwards progress and returns editable text", async () => {
    const job = await running();
    expect(requireKind).toHaveBeenCalledWith(job.file, ["jpeg", "png", "webp"], 15 * 1024 * 1024);
    expect(current.options().workerPath).toBe(`${window.location.origin}/vendor/ocr/worker.min.js`);
    expect(current.options().langPath).toBe(`${window.location.origin}/vendor/ocr/lang`);
    current.options().logger({ status: "recognizing text", progress: 0.5 });
    expect(job.progress).toHaveBeenCalledWith("recognizing text · 50%");
    current.worker.recognize.mockResolvedValue({ data: { text: "Order 12345", confidence: 95 } });
    current.create();
    expect((await job.result).text).toBe("Order 12345");
    expect(current.worker.recognize).toHaveBeenCalledWith(job.file);
    expect(current.worker.terminate).toHaveBeenCalled();
  });
  it("terminates the engine worker when cancelled during initialization", async () => {
    const job = await running(); const assertion = expect(job.result).rejects.toMatchObject({ name: "AbortError" });
    job.abort.abort(); await assertion;
    current.create();
    await vi.waitFor(() => expect(current.worker.terminate).toHaveBeenCalled());
    expect(current.worker.recognize).not.toHaveBeenCalled();
  });
  it("reports engine errors clearly, including errors without a message", async () => {
    const first = await running(); const assertion = expect(first.result).rejects.toThrow("Asset unavailable");
    current.reject(new Error("Asset unavailable")); await assertion;
    current = engine(); vi.stubGlobal("Tesseract", { createWorker: current.createWorker });
    const second = await running(); const fallback = expect(second.result).rejects.toThrow("Text recognition failed");
    current.reject(undefined); await fallback;
  });
  it("notes when no text was found", async () => {
    const job = await running();
    current.worker.recognize.mockResolvedValue({ data: { text: "", confidence: 0 } });
    current.create();
    expect((await job.result).notes?.join(" ")).toContain("No readable text");
  });
});
