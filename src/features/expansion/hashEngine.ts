import { MB, checkAbort, requireSize } from "./core";
export async function hashFile(file: Blob, signal?: AbortSignal) {
    requireSize(file, 100 * MB);
    checkAbort(signal);
    const digest = await crypto.subtle.digest("SHA-256", await file.arrayBuffer());
    checkAbort(signal);
    return [...new Uint8Array(digest)].map(n => n.toString(16).padStart(2, "0")).join("");
}
/** Accepts a bare digest, "sha256:<digest>", or a `sha256sum` line ("<digest>  filename"). */
export function normalizeExpectedHash(expected: string) {
    const value = expected.trim().replace(/^sha-?256[:=]\s*/i, "");
    const digest = /^([a-f\d]{64})(?:\s+\*?\S.*)?$/i.exec(value)?.[1];
    if (!digest)
        throw new Error("Expected SHA-256 must contain exactly 64 hexadecimal characters.");
    return digest.toLowerCase();
}
export function compareHash(actual: string, expected: string) {
    return actual.toLowerCase() === normalizeExpectedHash(expected);
}
