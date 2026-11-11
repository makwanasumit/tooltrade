"use client";
import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
// This module stays alive across client navigation. No persistent storage or URL payloads.
type Transfer = {
    target: string;
    text?: string;
    file?: File;
    expires: number;
};
let pending: Transfer | null = null;
let expiry: ReturnType<typeof setTimeout> | undefined;
export function clearHandoff() { pending = null; clearTimeout(expiry); }
export function setHandoff(target: string, data: {
    text?: string;
    file?: File;
}) {
    const size = data.file?.size ?? new Blob([data.text ?? ""]).size;
    if (size > 25 * 1024 * 1024)
        throw new Error("Handoff exceeds 25 MB. Download the result instead.");
    clearHandoff();
    pending = { ...data, target, expires: Date.now() + 120000 };
    expiry = setTimeout(clearHandoff, 120000);
}
export function useHandoff(target: string, onText?: (value: string) => void, onFile?: (file: File) => void) {
    const [imported, setImported] = useState(false);
    useEffect(() => {
        const timer = setTimeout(() => {
            if (!pending || pending.target !== target || pending.expires < Date.now())
                return;
            const value = pending;
            if ((value.text !== undefined && !onText) || (value.file && !onFile))
                return;
            clearHandoff();
            if (value.text !== undefined)
                onText?.(value.text);
            if (value.file)
                onFile?.(value.file);
            setImported(true);
        }, 0);
        return () => clearTimeout(timer);
    }, [target, onText, onFile]);
    return imported;
}
export function ImportNotice({ imported }: {
    imported: boolean;
}) {
    return imported ? <p role="status" className="tool-hint">Imported from another tool in this tab. Refresh clears the transfer.</p> : null;
}
export function HandoffButtons({ text, file }: {
    text?: string;
    file?: {
        name: string;
        blob: Blob;
    };
}) {
    const [error, setError] = useState("");
    const textTargets: [
        string,
        string
    ][] = [["json-formatter", "Validate JSON"], ["hidden-text-scanner", "Inspect hidden text"], ["pii-redactor", "Redact text"], ["token-counter", "Count tokens"], ["word-counter", "Measure text"]];
    const imageTargets: [
        string,
        string
    ][] = [["image-to-text", "Extract text"], ["image-cropper", "Crop image"], ["image-resizer", "Resize image"], ["photo-signature-resizer", "Fit upload limits"], ["image-compressor", "Compress image"], ["image-metadata", "Inspect metadata"]];
    const pathname = usePathname();
    // A link to the current tool would not remount it, so the transfer would never be picked up.
    const targets = (text !== undefined ? textTargets : file?.blob.type.startsWith("image/") ? imageTargets : []).filter(([target]) => pathname !== `/tools/${target}`);
    return <div className="tool-next-actions">{targets.map(([target, label]) => <Link className="tool-btn tool-btn--ghost tool-btn--sm" href={`/tools/${target}`} key={target} onClick={event => { try {
        setHandoff(target, text !== undefined ? { text } : { file: new File([file!.blob], file!.name, { type: file!.blob.type }) });
    }
    catch (e) {
        event.preventDefault();
        setError(e instanceof Error ? e.message : "Transfer failed.");
    } }}>{label}</Link>)}{error && <p role="alert">{error}</p>}</div>;
}
