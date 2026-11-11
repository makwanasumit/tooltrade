import type { ExpansionRequest } from "@/workers/expansion.worker";
import { checkAbort } from "./core";
export function runExpansion(req: ExpansionRequest, signal?: AbortSignal): Promise<string> {
    checkAbort(signal);
    return new Promise((resolve, reject) => {
        const worker = new Worker(new URL("../../workers/expansion.worker.ts", import.meta.url));
        const finish = () => { worker.terminate(); signal?.removeEventListener("abort", abort); };
        const abort = () => { finish(); reject(new DOMException("Processing cancelled.", "AbortError")); };
        signal?.addEventListener("abort", abort, { once: true });
        worker.onmessage = event => { finish(); if (event.data.ok)
            resolve(event.data.value);
        else
            reject(new Error(event.data.error)); };
        worker.onerror = () => { finish(); reject(new Error("Local worker failed. Reload and try a smaller input.")); };
        worker.postMessage(req);
    });
}
