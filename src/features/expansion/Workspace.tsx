"use client";
import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { AlertCircle, ArrowRight, CheckCircle2, Copy, Download, FileCheck2, Info, LoaderCircle, Monitor, RotateCcw, X } from "lucide-react";
import { FileDropzone } from "@/components/tools/workspace/FileDropzone";
import { TextWorkspace } from "@/components/tools/workspace/TextWorkspace";
import { FileQueue } from "@/components/tools/workspace/FileQueue";
import type { DetectedFileKind } from "@/lib/file-processing/signatures";
import { formatBytes, triggerBlobDownload } from "@/lib/file-processing/filenames";
import { ResultAnchor, useToolStage } from "@/components/tools/workspace/ToolFlow";
import type { ToolOutput } from "./core";
import { zipOutputs } from "./pdfEngine";
import { HandoffButtons } from "@/lib/tools/handoff";
export function useJob(hasInput = false) {
    const controller = useRef<AbortController | null>(null);
    const [busy, setBusy] = useState(false), [message, setMessage] = useState(""), [error, setError] = useState("");
    const [output, setOutput] = useState<ToolOutput | null>(null);
    const cancel = useCallback(() => { controller.current?.abort(); controller.current = null; setBusy(false); setMessage("Processing cancelled."); }, []);
    const clear = useCallback(() => { controller.current?.abort(); controller.current = null; setBusy(false); setOutput(null); setError(""); setMessage(""); }, []);
    useEffect(() => () => { controller.current?.abort(); }, []);
    const run = async (operation: (signal: AbortSignal, progress: (message: string) => void) => Promise<ToolOutput>) => {
        controller.current?.abort();
        const current = new AbortController();
        controller.current = current;
        setBusy(true);
        setError("");
        setOutput(null);
        setMessage("Processing on your device…");
        try {
            const result = await operation(current.signal, value => { if (controller.current === current)
                setMessage(value); });
            if (controller.current === current && !current.signal.aborted) {
                setOutput(result);
                setMessage("Processing complete.");
            }
        }
        catch (e) {
            if (controller.current === current && !current.signal.aborted)
                setError(e instanceof Error ? e.message : "Processing failed.");
        }
        finally {
            if (controller.current === current) {
                controller.current = null;
                setBusy(false);
            }
        }
    };
    useToolStage(output ? 2 : hasInput ? 1 : 0);
    return { busy, message, error, output, run, clear, cancel };
}
export function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return <label className="tool-field"><span className="tool-label">{label}</span>{children}</label>;
}

export function SourceEditor({ label, value, onChange, maxLength, rows = 10, codeFilename }: {
  label: string; value: string; onChange: (value: string) => void; maxLength: number; rows?: number; codeFilename?: string;
}) {
  return <TextWorkspace value={value} onChange={onChange}
    label={label} placeholder={codeFilename ? "Paste your JSON here…" : "Paste or type your text here…"}
    rows={rows} maxBytes={maxLength} monospace allowFileImport={false} codeFilename={codeFilename} />;
}

export function FileInput({ accept = "", multiple = false, onChange, disabled, files, maxFileBytes, label, helperText, allowPaste = true }: {
  accept?: string; multiple?: boolean; onChange: (files: File[]) => void; disabled?: boolean;
  files?: File[]; maxFileBytes?: number; label?: string; helperText?: string; allowPaste?: boolean;
}) {
  const [selected, setSelected] = useState<File[]>([]);
  const current = files ?? selected;
  const anyFile = !accept;
  const isDocument = accept.includes(".docx");
  const isPdf = accept === ".pdf";
  const isHeic = accept.includes(".heic");
  const isText = accept.includes(".csv");
  const kinds: DetectedFileKind[] = anyFile ? [] : isDocument ? ["docx", "pdf"] : isPdf ? ["pdf"] : isHeic ? ["heic"] : isText ? ["text"] : ["jpeg", "png", "webp"];
  const limit = maxFileBytes ?? (anyFile ? 100 : isPdf ? 50 : isDocument || isHeic ? 20 : isText ? 10 : 25) * 1024 * 1024;
  const update = (next: File[]) => { setSelected(next); onChange(next); };
  return <div className="space-y-3">
    <FileDropzone acceptAttr={accept} allowedKinds={kinds} allowAnyFile={anyFile} allowEmpty={anyFile}
      maxFileBytes={limit} maxFiles={multiple ? 5 : 1} multiple={multiple} disabled={disabled} allowPaste={allowPaste}
      inputLabel={multiple ? "Choose files" : "Choose file"} count={current.length}
      label={label ?? (anyFile ? "Drop a file to calculate its checksum" : isDocument ? "Drop a document to convert" : isPdf ? "Drop your PDF here" : isHeic ? "Drop HEIC photos here" : isText ? "Drop a CSV, TSV, or JSON file" : "Drop your image here")}
      helperText={helperText ?? `${anyFile ? "Any file format" : accept.replaceAll(".", "").replaceAll(",", " · ").toUpperCase()} · Up to ${formatBytes(limit)}${multiple ? " per file · 5 files per batch" : " per file"}. Processing stays on your device.`}
      onFilesAccepted={update} />
    {current.length > 0 && <FileQueue files={current} disabled={disabled} onRemove={index => update(current.filter((_, i) => i !== index))} />}
  </div>;
}

export function JobActions({ job, onRun, disabled = false, label = "Process" }: {
  job: ReturnType<typeof useJob>; onRun: () => void; disabled?: boolean; label?: string;
}) {
  return <div className="space-y-3">
    <div className="tool-action-rail">
      <p className="tool-hint flex items-center gap-2"><Monitor className="w-4 h-4 shrink-0" aria-hidden="true" />{job.busy ? "Working on your device" : "Ready when you are"}</p>
      <div className="tool-actions">
        <button type="button" className="tool-btn" disabled={job.busy || disabled} onClick={onRun}>
          {job.busy ? <LoaderCircle className="animate-spin" aria-hidden="true" /> : <ArrowRight aria-hidden="true" />}
          {job.busy ? "Processing…" : label}
        </button>
        {job.busy ? <button type="button" className="tool-btn tool-btn--danger-ghost" onClick={job.cancel}><X aria-hidden="true" />Cancel</button> :
          <button type="button" className="tool-btn tool-btn--ghost" disabled={!job.output && !job.error && !job.message} onClick={job.clear}><RotateCcw aria-hidden="true" />Clear result</button>}
      </div>
    </div>
    <p role="status" className="tool-hint" aria-live="polite">{job.message}</p>
    {job.busy && <div className="tool-progress tool-progress--indeterminate" role="progressbar" aria-label="Processing on your device"><span className="tool-progress__bar" /></div>}
    {job.error && <div role="alert" className="tool-notice tool-notice--error"><AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" /><p className="whitespace-pre-wrap">{job.error}</p></div>}
  </div>;
}

export function Output({ output, extension = "txt", onTextChange, filename = "result", handoff = true }: {
  output: ToolOutput | null; extension?: string; onTextChange?: (text: string) => void; filename?: string; handoff?: boolean;
}) {
  const [notice, setNotice] = useState("");
  const [zipping, setZipping] = useState(false);
  if (!output) return null;
  const textRows = Math.min(12, Math.max(3, (output.text?.split("\n").length ?? 0) + 1));
  const fileCount = output.files?.length ?? 0;
  const totalBytes = output.files?.reduce((sum, file) => sum + file.blob.size, 0) ?? 0;
  return <ResultAnchor active label="Result" className="tool-output space-y-5">
    <div className="tool-result tool-result__summary">
      <div className="flex items-center gap-3"><CheckCircle2 className="w-6 h-6 shrink-0" aria-hidden="true" /><div><p className="tool-label !mb-1">Ready to use</p><h2 className="heading-s">Your result</h2></div></div>
      <span className="tool-output__metric">{fileCount ? `${fileCount} ${fileCount === 1 ? "file" : "files"} · ${formatBytes(totalBytes)}` : `${(output.text?.length ?? 0).toLocaleString()} characters`}</span>
    </div>
    {output.verdict && <div role="status" className={`tool-notice ${output.verdict.ok ? "" : "tool-notice--error"}`}>{output.verdict.ok ? <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" /> : <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />}<ul className="space-y-1.5 font-semibold">{output.verdict.lines.map((line, i) => <li key={i}>{line}</li>)}</ul></div>}
    {output.notes && output.notes.length > 0 && <div className="tool-notice"><Info className="w-4 h-4 shrink-0" aria-hidden="true" /><ul className="space-y-1.5">{output.notes.map((note, i) => <li key={i}>{note}</li>)}</ul></div>}
    {output.text !== undefined && <div className="tool-card space-y-4">
      <div className="tool-section-heading"><h3 className="tool-label !mb-0">Inspect the output</h3><span className="tool-hint font-mono">.{extension}</span></div>
      <Field label="Result text"><textarea className="tool-input tool-input--mono tool-editor" style={textRows < 6 ? { minHeight: "auto" } : undefined} rows={textRows} value={output.text} readOnly={!onTextChange} onChange={event => onTextChange?.(event.target.value)} /></Field>
      <div className="tool-actions"><button type="button" className="tool-btn" onClick={async () => { try { await navigator.clipboard.writeText(output.text ?? ""); setNotice("Copied."); } catch { setNotice("Copy unavailable. Select the text or download it."); } }}><Copy aria-hidden="true" />Copy result</button>
        <button type="button" className="tool-btn tool-btn--ghost" onClick={() => triggerBlobDownload(new Blob([output.text!], { type: "text/plain;charset=utf-8" }), `${filename}.${extension}`)}><Download aria-hidden="true" />Download .{extension}</button></div>
      {handoff && <div className="tool-output__next"><p className="tool-label">Continue with this text</p><HandoffButtons text={output.text} /></div>}
    </div>}
    {fileCount > 0 && <div className="tool-card space-y-4"><div className="tool-section-heading"><h3 className="tool-label !mb-0">Export files</h3><span className="tool-hint">{formatBytes(totalBytes)} total</span></div>
      <ul className="tool-downloads">{output.files!.map((file, i) => <li key={i} className="tool-download-row"><div className="tool-download-row__main"><span className="tool-download-row__icon"><FileCheck2 className="w-5 h-5" aria-hidden="true" /></span><div className="min-w-0"><p className="font-semibold text-sm break-all">{file.name}</p><p className="tool-hint font-mono">{formatBytes(file.blob.size)}</p></div><button type="button" className="tool-btn tool-btn--ghost tool-btn--sm" onClick={() => triggerBlobDownload(file.blob, file.name)}><Download aria-hidden="true" /><span>Download {file.name}</span></button></div><HandoffButtons file={file} /></li>)}</ul>
      {fileCount > 1 && <button type="button" className="tool-btn" disabled={zipping} onClick={async () => { setZipping(true); try { triggerBlobDownload(await zipOutputs(output.files!), "results.zip"); } catch { setNotice("ZIP export failed. Download files individually."); } finally { setZipping(false); } }}>{zipping ? <LoaderCircle className="animate-spin" aria-hidden="true" /> : <Download aria-hidden="true" />}{zipping ? "Preparing ZIP…" : "Download ZIP"}</button>}
    </div>}
    <p role="status" className="tool-hint" aria-live="polite">{notice}</p>
  </ResultAnchor>;
}
export function RelatedHint() {
  return <p className="tool-local-note"><Monitor className="w-4 h-4 shrink-0" aria-hidden="true" /><span>Process here. Keep it on your device. <Link className="underline underline-offset-2" href="/guides/verify-local-processing">How it works</Link></span></p>;
}
