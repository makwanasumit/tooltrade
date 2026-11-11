"use client";
import React, { useState } from "react";
import { Field, FileInput, JobActions, Output, useJob } from "./Workspace";
import { convertHeic, readQr } from "./optionalEngines";
export { ImageToTextTool } from "./ImageToTextTool";
export function QrReaderTool() { return <OptionalWorkspace mode="qr" />; }
export function HeicConverterTool() { return <OptionalWorkspace mode="heic" />; }
function OptionalWorkspace({ mode }: { mode: "qr" | "heic" }) {
  const [files, setFiles] = useState<File[]>([]), [format, setFormat] = useState("image/jpeg");
  const job = useJob(files.length > 0);
  return <div className="expansion-workspace space-y-6"><p className="tool-hint">Preview only. Local decoder assets and release verification are pending. This tool is not listed publicly.</p>
    <FileInput files={files} maxFileBytes={20 * 1024 * 1024} multiple={mode === "heic"} accept={mode === "heic" ? ".heic,.heif" : ".jpg,.jpeg,.png,.webp"} disabled={job.busy} onChange={files => { job.clear(); setFiles(files); }} />
    {mode === "heic" && <Field label="Output format"><select className="tool-input" disabled={job.busy} value={format} onChange={event => { job.clear(); setFormat(event.target.value); }}><option value="image/jpeg">JPEG</option><option value="image/png">PNG</option></select></Field>}
    <JobActions job={job} disabled={!files.length} label={mode === "qr" ? "Read QR code" : "Convert HEIC"} onRun={() => void job.run(async (signal, progress) => {
      if (mode === "qr") return readQr(files[0]!, signal);
      if (files.length > 5) throw new Error("Choose at most five files.");
      const output: NonNullable<Awaited<ReturnType<typeof convertHeic>>["files"]> = [], notes: string[] = [];
      for (let index = 0; index < files.length; index++) {
        progress(`Converting image ${index + 1}/${files.length}…`);
        try { const result = await convertHeic(files[index]!, format, 0.9, signal); output.push(...(result.files ?? []).map(file => ({ ...file, name: `${index + 1}-${file.name}` }))); notes.push(...result.notes ?? []); }
        catch (error) { if (signal.aborted) throw error; notes.push(`${files[index]!.name}: ${error instanceof Error ? error.message : "conversion failed"}`); }
      }
      if (!output.length) throw new Error(notes.join("\n"));
      return { files: output, notes: [...new Set(notes)] };
    })} /><Output output={job.output} />
  </div>;
}
