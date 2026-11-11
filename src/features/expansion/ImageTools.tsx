/* eslint-disable @next/next/no-img-element -- Local Blob previews must not use an image proxy. */
"use client";
import React, { useEffect, useRef, useState } from "react";
import { FileInput, JobActions, Output, useJob } from "./Workspace";
import { cropTransformedImage } from "./imageEngine";
import { InteractiveCropper } from "@/components/tools/workspace/cropper/InteractiveCropper";
import { metadataTool } from "./metadataEngine";
import { ImportNotice, useHandoff } from "@/lib/tools/handoff";
export function ImageMetadataTool() {
    const [file, setFile] = useState<File | null>(null), [clean, setClean] = useState(false);
    const job = useJob(Boolean(file));
    const imported = useHandoff("image-metadata", undefined, setFile);
    return <div className="expansion-workspace space-y-6"><ImportNotice imported={imported}/><FileInput files={file ? [file] : []} accept=".jpg,.jpeg,.png,.webp" disabled={job.busy} onChange={files => { job.clear(); setFile(files[0] ?? null); }}/><p className="tool-hint">Up to 25 MB. Inspect first. Cleaning removes EXIF, XMP, IPTC, comments and known text metadata blocks while retaining encoded pixels and color profiles. Unknown fields may remain.</p><fieldset disabled={job.busy} className="tool-options space-y-3"><legend className="tool-options__title">Privacy settings</legend><label className="tool-check"><input type="checkbox" disabled={job.busy} checked={clean} onChange={e => { job.clear(); setClean(e.target.checked); }}/> Also remove supported metadata and verify output</label><p className="tool-hint">Cleaning is blocked for detected provenance, unreadable EXIF, or orientation-dependent images. No provenance signature validation is performed.</p></fieldset><JobActions job={job} disabled={!file} label={clean ? "Inspect and clean" : "Inspect metadata"} onRun={() => { if (file)
        void job.run(() => metadataTool(file, clean)); }}/><Output output={job.output} extension="json" filename="metadata-report"/></div>;
}
export function ImageCropperTool() {
    const [file, setFile] = useState<File | null>(null);
    const job = useJob(Boolean(file));
    const imported = useHandoff("image-cropper", undefined, setFile);
    const resultImage = job.output?.files?.[0]?.blob;
    const resultRef = useRef<HTMLImageElement>(null);
    useEffect(() => {
        if (!resultImage) return;
        const url = URL.createObjectURL(resultImage);
        if (resultRef.current) resultRef.current.src = url;
        return () => URL.revokeObjectURL(url);
    }, [resultImage]);
    return <div className="expansion-workspace space-y-6">
        <ImportNotice imported={imported} />
        {!file && <p role="status" className="tool-hint">Choose an image to start cropping.</p>}
        <FileInput files={file ? [file] : []} accept=".jpg,.jpeg,.png,.webp" disabled={job.busy} onChange={files => { job.clear(); setFile(files[0] ?? null); }} />
        {file && <InteractiveCropper file={file} disabled={job.busy} onEdit={job.clear} onExport={options => void job.run(signal => cropTransformedImage(file, options, signal))} />}
        <p className="tool-hint">25 MB input · 16 million pixels. Drag to select, rotate to straighten, then crop and export. Re-encoding removes metadata; animation becomes a still image.</p>
        {job.busy && <div className="tool-action-rail"><p role="status" className="tool-hint">{job.message}</p><button type="button" className="tool-btn tool-btn--ghost" onClick={job.cancel}>Cancel export</button></div>}
        {job.error && <p role="alert" className="tool-notice tool-notice--error">{job.error}</p>}
        {resultImage && <section className="tool-card space-y-3" aria-label="Export preview"><h2 className="tool-label">Cropped image</h2><img ref={resultRef} alt="Cropped output preview" className="max-h-80 max-w-full object-contain" /></section>}
        <Output output={job.output} filename="cropped" />
    </div>;
}
