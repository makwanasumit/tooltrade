/* eslint-disable @next/next/no-img-element -- Source previews use local Blob URLs. */
"use client";
import React, { useEffect, useRef, useState } from "react";
import { Languages, ScanText } from "lucide-react";
import { FileInput, JobActions, Output, useJob } from "./Workspace";
import { recognizeImage } from "./ocrEngine";
import { checkAbort } from "./core";
import { ImportNotice, useHandoff } from "@/lib/tools/handoff";

export function ImageToTextTool() {
  const [file, setFile] = useState<File | null>(null), [consent, setConsent] = useState(false), [text, setText] = useState("");
  const job = useJob(Boolean(file)), imported = useHandoff("image-to-text", undefined, setFile);
  const preview = useRef<HTMLImageElement>(null);
  useEffect(() => {
    if (!file) return;
    const url = URL.createObjectURL(file);
    if (preview.current) preview.current.src = url;
    return () => URL.revokeObjectURL(url);
  }, [file]);
  return <div className="expansion-workspace space-y-6">
    <ImportNotice imported={imported} />
    <p className="tool-local-note"><ScanText className="w-4 h-4" aria-hidden="true" />Extract text from a photo, screenshot, or scanned image. Your image stays on this device.</p>
    <FileInput files={file ? [file] : []} accept=".jpg,.jpeg,.png,.webp" maxFileBytes={15 * 1024 * 1024} disabled={job.busy} onChange={files => { job.clear(); setText(""); setFile(files[0] ?? null); }} />
    {file && <div className="tool-card space-y-3"><h2 className="tool-label">Source image</h2><img ref={preview} alt="Image to recognize" className="max-h-80 max-w-full object-contain" /></div>}
    <fieldset disabled={job.busy} className="tool-options space-y-4"><legend className="tool-options__title">Recognition settings</legend>
      <p className="flex items-center gap-2 text-sm"><Languages className="w-4 h-4" aria-hidden="true" /><strong>English · Printed text</strong></p>
      <label className="tool-check"><input type="checkbox" checked={consent} onChange={event => setConsent(event.target.checked)} /><span>Load the local OCR engine and English language data (up to 12 MB for the selected runtime on the first run). Your image is not uploaded.</span></label>
      <p className="tool-hint">For best results, crop away unnecessary background, straighten the image, and use clear, well-lit text. Maximum 15 MB and 16 million pixels.</p>
    </fieldset>
    <JobActions job={job} label="Extract text" disabled={!file || !consent} onRun={() => { if (file) void job.run(async (signal, progress) => {
      const result = await recognizeImage(file, signal, progress); checkAbort(signal); setText(result.text ?? ""); return result;
    }); }} />
    {job.output && <p className="tool-hint">Edit any recognition mistakes below before copying, downloading, or using another tool.</p>}
    <Output output={job.output ? { ...job.output, text } : null} onTextChange={setText} />
  </div>;
}
