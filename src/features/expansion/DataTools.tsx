"use client";
import React, { useMemo, useState } from "react";
import { AlertCircle } from "lucide-react";
import { Field, FileInput, JobActions, Output, SourceEditor, useJob } from "./Workspace";
import { runExpansion } from "./runWorker";
import { requireKind, MB } from "./core";
import { ImportNotice, useHandoff } from "@/lib/tools/handoff";
export function CsvJsonTool() {
    const [source, setSource] = useState(""), [reverse, setReverse] = useState(false), [delimiter, setDelimiter] = useState(","), [header, setHeader] = useState(true), [escape, setEscape] = useState(true);
    const [loadError, setLoadError] = useState("");
    const job = useJob(Boolean(source));
    const imported = useHandoff("csv-json-converter", setSource);
    const loadFile = async (file: File | undefined) => {
        job.clear();
        setLoadError("");
        if (!file) { setSource(""); return; }
        try {
            await requireKind(file, ["text"], 10 * MB);
            const text = await file.text();
            setSource(text);
            // Pick the direction and delimiter that match the file, so a TSV or JSON file converts without extra setup.
            if (/\.json$/i.test(file.name) || /^\s*[[{]/.test(text)) setReverse(true);
            else { setReverse(false); if (/\.tsv$/i.test(file.name)) setDelimiter("\t"); }
        }
        catch (e) { setLoadError(e instanceof Error ? e.message : "Unable to read this file."); }
    };
    return <div className="expansion-workspace space-y-6"><ImportNotice imported={imported}/><FileInput accept=".csv,.tsv,.json,.txt" disabled={job.busy} onChange={files => void loadFile(files[0])}/>{loadError && <div role="alert" className="tool-notice tool-notice--error"><AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" /><p>{loadError}</p></div>}<fieldset disabled={job.busy} onChange={job.clear} className="tool-options space-y-4"><legend className="tool-options__title">Configure your input</legend><div className="grid sm:grid-cols-2 gap-4"><Field label="Direction"><select className="tool-input" value={String(reverse)} onChange={e => setReverse(e.target.value === "true")}><option value="false">CSV → JSON</option><option value="true">JSON → CSV</option></select></Field><Field label="Delimiter"><select className="tool-input" value={delimiter} onChange={e => setDelimiter(e.target.value)}><option value=",">Comma</option><option value=";">Semicolon</option><option value={"\t"}>Tab</option><option value="|">Pipe</option></select></Field></div>{reverse ? <label className="tool-check"><input type="checkbox" checked={escape} onChange={e => setEscape(e.target.checked)}/> Escape spreadsheet formulas in CSV output (adds apostrophes)</label> : <label className="tool-check"><input type="checkbox" checked={header} onChange={e => setHeader(e.target.checked)}/> First CSV row contains headers</label>}<SourceEditor label="Source data" value={source} onChange={next => { job.clear(); setSource(next); }} maxLength={10000000} codeFilename={reverse ? "input.json" : undefined} /></fieldset><p className="tool-hint">Strings are preserved, including leading zeros. JSON nested values are rejected. Null/missing cells become empty CSV fields. Maximum 10 MB / 100,000 rows.</p><JobActions job={job} disabled={!source} label="Convert data" onRun={() => void job.run(async (signal) => ({ text: await runExpansion({ action: "csv", source, reverse, delimiter, header, escape }, signal) }))}/>{job.output?.text && !reverse && <CsvPreview value={job.output.text}/>}<Output output={job.output} extension={reverse ? "csv" : "json"} filename="converted"/></div>;
}
export function TextJsonDiffTool() {
    const [before, setBefore] = useState(""), [after, setAfter] = useState(""), [json, setJson] = useState(false), [ignoreWhitespace, setIgnore] = useState(false);
    const job = useJob(Boolean(before || after));
    return <div className="expansion-workspace space-y-6"><fieldset disabled={job.busy} onChange={job.clear} className="tool-options space-y-4"><legend className="tool-options__title">Configure your input</legend><Field label="Comparison mode"><select className="tool-input" value={String(json)} onChange={e => setJson(e.target.value === "true")}><option value="false">Text lines</option><option value="true">JSON structure (ignore object key order)</option></select></Field><label className="tool-check"><input type="checkbox" disabled={json} checked={ignoreWhitespace} onChange={e => setIgnore(e.target.checked)}/> Ignore text whitespace differences</label><div className="grid md:grid-cols-2 gap-4"><SourceEditor label="Original text" value={before} onChange={next => { job.clear(); setBefore(next); }} rows={12} maxLength={json ? 200000 : 100000} codeFilename={json ? "original.json" : undefined} /><SourceEditor label="Changed text" value={after} onChange={next => { job.clear(); setAfter(next); }} rows={12} maxLength={json ? 200000 : 100000} codeFilename={json ? "changed.json" : undefined} /></div></fieldset><p className="tool-hint">Text: + added / − removed / space unchanged; line endings are normalized. JSON: arrays retain order, duplicate keys and unsafe integers are rejected; decimal values use JavaScript numeric precision.</p><JobActions job={job} label="Compare" disabled={!before && !after} onRun={() => void job.run(async (signal) => {
            const text = await runExpansion({ action: "diff", before, after, json, ignoreWhitespace }, signal);
            return { text, notes: [diffSummary(text, json)] };
        })}/>{job.output?.text && !json && <DiffPreview value={job.output.text}/>}<Output output={job.output} extension={json ? "json" : "diff"} filename="comparison"/></div>;
}
function diffSummary(text: string, json: boolean) {
    if (json) {
        const changes = JSON.parse(text) as { kind: string }[];
        if (!changes.length) return "No differences: both JSON documents have the same structure and values.";
        const count = (kind: string) => changes.filter(change => change.kind === kind).length;
        return `${changes.length} ${changes.length === 1 ? "difference" : "differences"}: ${count("added")} added, ${count("removed")} removed, ${count("changed")} changed.`;
    }
    const lines = text.split("\n");
    const added = lines.filter(line => line.startsWith("+")).length, removed = lines.filter(line => line.startsWith("-")).length;
    return added || removed ? `${added} ${added === 1 ? "line" : "lines"} added, ${removed} removed.` : "No differences: both texts match line for line.";
}
function CsvPreview({ value }: {
    value: string;
}) {
    const rows = useMemo(() => JSON.parse(value) as (Record<string, string> | string[])[], [value]);
    const keys = Object.keys(rows[0] ?? {});
    return <section className="tool-panel overflow-auto" aria-label="Converted table preview"><h2 className="font-bold mb-3">Table preview (first 20 rows)</h2><table className="tool-table"><thead><tr>{keys.slice(0, 20).map(key => <th  key={key}>{key}</th>)}</tr></thead><tbody>{rows.slice(0, 20).map((row, index) => <tr key={index}>{keys.slice(0, 20).map(key => <td className="whitespace-pre-wrap break-all" key={key}>{String((row as Record<string, string>)[key] ?? "")}</td>)}</tr>)}</tbody></table><p className="tool-hint">{rows.length} rows; up to 20 columns shown. Download contains the complete result.</p></section>;
}
function DiffPreview({ value }: {
    value: string;
}) {
    return <section className="tool-panel overflow-auto" aria-label="Highlighted differences"><h2 className="font-bold mb-3">Line comparison</h2>{value.split("\n").slice(0, 1000).map((line, i) => <pre key={i} className="tool-diff-line" data-change={line.startsWith("+") ? "added" : line.startsWith("-") ? "removed" : "same"}>{line || " "}</pre>)}<p className="tool-hint">Preview shows up to 1,000 lines. The downloadable diff contains all lines.</p></section>;
}
