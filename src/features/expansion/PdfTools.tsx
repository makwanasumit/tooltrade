"use client";
import React, { useState } from "react";
import { Field, FileInput, JobActions, Output, RelatedHint, useJob } from "./Workspace";
import { pdfToImages, pdfToText } from "./pdfEngine";
import { documentToMarkdown } from "./documentEngine";
export function PdfToImageTool() { return <PdfWorkspace mode="images"/>; }
export function PdfToTextTool() { return <PdfWorkspace mode="text"/>; }
export function DocumentMarkdownTool() { return <PdfWorkspace mode="markdown"/>; }
function PdfWorkspace({ mode }: {
    mode: "images" | "text" | "markdown";
}) {
    const [file, setFile] = useState<File | null>(null), [ranges, setRanges] = useState(""), [format, setFormat] = useState("image/jpeg"), [dpi, setDpi] = useState(144), [quality, setQuality] = useState(0.9), [separators, setSeparators] = useState(true);
    const job = useJob(Boolean(file));
    const run = () => { if (file)
        void job.run((signal, progress) => mode === "images" ? pdfToImages(file, ranges, format, dpi, quality, signal, progress) : mode === "text" ? pdfToText(file, ranges, separators, signal, progress) : documentToMarkdown(file, signal)); };
    return <div className="expansion-workspace space-y-6"><RelatedHint /><FileInput files={file ? [file] : []} accept={mode === "markdown" ? ".docx,.pdf" : ".pdf"} disabled={job.busy} onChange={files => { job.clear(); setFile(files[0] ?? null); }}/>
    <fieldset disabled={job.busy} onChange={job.clear} className="tool-options grid sm:grid-cols-2 gap-4"><legend className="tool-options__title">Export settings</legend>
      {mode !== "markdown" && <Field label="Pages (blank = all; example: 1-3, 5)"><input className="tool-input" value={ranges} onChange={e => setRanges(e.target.value)}/></Field>}
      {mode === "images" && <><Field label="Image format"><select className="tool-input" value={format} onChange={e => setFormat(e.target.value)}><option value="image/jpeg">JPEG</option><option value="image/png">PNG</option></select></Field><Field label="Resolution (DPI, 36–300)"><input type="number" className="tool-input" min={36} max={300} value={dpi} onChange={e => setDpi(Number(e.target.value))}/></Field>{format === "image/jpeg" && <Field label="JPEG quality (0.1–1)"><input type="number" className="tool-input" min={0.1} max={1} step={0.1} value={quality} onChange={e => setQuality(Number(e.target.value))}/></Field>}</>}
      {mode === "text" && <label className="tool-check"><input type="checkbox" checked={separators} onChange={e => setSeparators(e.target.checked)}/>Include page markers</label>}
    </fieldset>
    <p className="tool-hint">{mode === "markdown" ? "DOCX: 20 MB, 40 MB expanded archive. Text-native PDFs supported; images and complex formatting are omitted." : mode === "images" ? "50 MB input · 100 selected pages · 16 million pixels per page · 100 MB combined output." : "50 MB input · 200 selected pages · selectable text only. Scanned pages need OCR."}</p>
    <JobActions job={job} disabled={!file} onRun={run} label={mode === "images" ? "Export images" : mode === "markdown" ? "Convert to Markdown" : "Extract text"}/><Output output={job.output} extension={mode === "markdown" ? "md" : "txt"} filename={file ? file.name.replace(/\.[^.]+$/, "") || "document" : "result"}/>
  </div>;
}
