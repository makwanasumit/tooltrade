"use client";
import React, { useId, useState, useSyncExternalStore } from "react";
import { Field, FileInput, JobActions, Output, useJob } from "./Workspace";
import { runExpansion } from "./runWorker";
import { compareHash, normalizeExpectedHash } from "./hashEngine";
import { describeInstant, timestampToMs, wallTimeToMs } from "./timezoneEngine";
export function FileHashTool() {
    const [file, setFile] = useState<File | null>(null), [second, setSecond] = useState<File | null>(null), [expected, setExpected] = useState("");
    const job = useJob(Boolean(file));
    return <div className="expansion-workspace space-y-6"><FileInput files={file ? [file] : []} disabled={job.busy} onChange={files => { job.clear(); setFile(files[0] ?? null); }}/><p className="tool-hint">SHA-256 · up to 100 MB per file · hashed in a background worker on your device.</p><Field label="Expected SHA-256 (optional)"><input className="tool-input font-mono" disabled={job.busy} value={expected} spellCheck={false} autoComplete="off" placeholder="Paste the 64-character checksum from the download page" onChange={e => { job.clear(); setExpected(e.target.value); }}/></Field><details className="tool-panel"><summary>Compare a second file</summary><FileInput files={second ? [second] : []} allowPaste={false} label="Drop a second file to compare" disabled={job.busy} onChange={files => { job.clear(); setSecond(files[0] ?? null); }}/></details><JobActions job={job} disabled={!file} label="Calculate SHA-256" onRun={() => {
            if (file)
                void job.run(async (signal) => {
                    // Validate the expected value before spending time hashing a large file.
                    if (expected.trim()) normalizeExpectedHash(expected);
                    const hash = await runExpansion({ action: "hash", file }, signal);
                    const checks: { ok: boolean; line: string }[] = [];
                    if (expected.trim()) {
                        const match = compareHash(hash, expected);
                        checks.push({ ok: match, line: match ? "✓ Matches the expected SHA-256." : "✗ Does not match the expected SHA-256." });
                    }
                    if (second) {
                        const match = hash === await runExpansion({ action: "hash", file: second }, signal);
                        checks.push({ ok: match, line: match ? `✓ ${second.name} has the same SHA-256.` : `✗ ${second.name} has a different SHA-256.` });
                    }
                    return { text: hash, notes: ["A matching digest does not verify authenticity or absence of malware."], ...(checks.length ? { verdict: { ok: checks.every(check => check.ok), lines: checks.map(check => check.line) } } : {}) };
                });
        }}/><Output output={job.output} handoff={false} filename="sha256"/></div>;
}
const noZones: string[] = [];
const noSubscription = () => () => undefined;
let cachedZones: string[] | undefined;
function timeZones() {
    if (cachedZones) return cachedZones;
    let zones: string[];
    try { zones = Intl.supportedValuesOf("timeZone"); } catch { zones = ["Asia/Kolkata", "America/New_York", "Europe/London"]; }
    return cachedZones = zones.includes("UTC") ? zones : ["UTC", ...zones];
}
function checkZone(zone: string, label: string) {
    try { new Intl.DateTimeFormat("en", { timeZone: zone }); }
    catch { throw new Error(`${label} “${zone}” is not a recognised IANA time zone. Choose one from the suggestions, for example Asia/Kolkata or America/New_York.`); }
    return zone;
}
export function TimestampTimezoneTool() {
    const [mode, setMode] = useState("timestamp"), [value, setValue] = useState("0"), [unit, setUnit] = useState<"seconds" | "milliseconds">("seconds"), [source, setSource] = useState("UTC"), [target, setTarget] = useState("Asia/Kolkata"), [choice, setChoice] = useState<"reject" | "earlier" | "later">("reject");
    const job = useJob(Boolean(value));
    // The browser's zone list is read only on the client; the server's ICU data can differ.
    const zoneList = useId(), zones = useSyncExternalStore(noSubscription, timeZones, () => noZones);
    return <div className="expansion-workspace space-y-6"><datalist id={zoneList}>{zones.map(zone => <option key={zone} value={zone} />)}</datalist><fieldset disabled={job.busy} onChange={job.clear} className="tool-options grid sm:grid-cols-2 gap-4"><legend className="tool-options__title">Conversion settings</legend><Field label="Input type"><select className="tool-input" value={mode} onChange={e => { setMode(e.target.value); setValue(e.target.value === "timestamp" ? "0" : "2026-11-27T12:00"); }}><option value="timestamp">Unix timestamp</option><option value="wall">Local date and time</option></select></Field><Field label={mode === "timestamp" ? "Timestamp" : "Local date and time"}><input className="tool-input" type={mode === "timestamp" ? "text" : "datetime-local"} inputMode={mode === "timestamp" ? "numeric" : undefined} step={mode === "timestamp" ? undefined : 1} value={value} onChange={e => setValue(e.target.value)}/></Field>{mode === "timestamp" ? <Field label="Timestamp unit"><select className="tool-input" value={unit} onChange={e => setUnit(e.target.value as typeof unit)}><option value="seconds">Seconds</option><option value="milliseconds">Milliseconds</option></select></Field> : <><Field label="Source time zone"><input className="tool-input" list={zoneList} autoComplete="off" spellCheck={false} value={source} onChange={e => setSource(e.target.value)} placeholder="America/New_York"/></Field><Field label="Repeated daylight-saving time"><select className="tool-input" value={choice} onChange={e => setChoice(e.target.value as typeof choice)}><option value="reject">Ask me to choose</option><option value="earlier">Earlier occurrence</option><option value="later">Later occurrence</option></select></Field></>}<Field label="Target time zone"><input className="tool-input" list={zoneList} autoComplete="off" spellCheck={false} value={target} onChange={e => setTarget(e.target.value)} placeholder="Asia/Kolkata"/></Field></fieldset><p className="tool-hint">Use IANA zones such as UTC, Asia/Kolkata, or America/New_York. Wall-clock inputs support 1970–2100, reject nonexistent times, and require a choice for repeated times. Future rules depend on this browser’s database.</p><JobActions job={job} label="Convert time" disabled={!value.trim()} onRun={() => void job.run(async () => {
            const zone = checkZone(target.trim(), "Target time zone");
            const ms = mode === "timestamp" ? timestampToMs(value.trim(), unit) : wallTimeToMs(value, checkZone(source.trim(), "Source time zone"), choice);
            return { text: describeInstant(ms, zone) };
        })}/><Output output={job.output} handoff={false} filename="converted-time"/></div>;
}
