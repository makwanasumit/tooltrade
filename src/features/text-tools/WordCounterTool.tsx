"use client";

import { ImportNotice, useHandoff } from "@/lib/tools/handoff";
import React, { useMemo, useState } from "react";
import Link from "next/link";
import { Copy, Download, Sparkles, Eraser, ArrowRight } from "lucide-react";
import { TextWorkspace } from "@/components/tools/workspace/TextWorkspace";
import { StatusAnnouncer } from "@/components/tools/workspace/StatusAnnouncer";
import { countTextStats, normalizeExtraSpaces, cleanupText, type CleanupOperation } from "./wordCounterEngine";
import { triggerBlobDownload } from "@/lib/file-processing/filenames";
import { trackToolEvent } from "@/lib/analytics/tracker";
import { useToolStage } from "@/components/tools/workspace/ToolFlow";

const SAMPLE_TEXT = `Everyday Tools Hub runs completely in your browser.\n\nWhether you are drafting an application essay, checking product documentation, or preparing text for an AI assistant, clear measurement helps you stay within limits without sending drafts to third-party servers.`;

export function WordCounterTool() {
  const [text, setText] = useState("");
  const imported = useHandoff("word-counter", setText);
  const [statusMsg, setStatusMsg] = useState("");

  const [cleanup, setCleanup] = useState<CleanupOperation>("deduplicate");
  const [locale, setLocale] = useState("en");
  const [caseSensitive, setCaseSensitive] = useState(true);
  const [original, setOriginal] = useState<string | null>(null);

  const stats = useMemo(() => countTextStats(text), [text]);

  const handleCopy = async () => {
    if (!text) return;
    await navigator.clipboard.writeText(text);
    setStatusMsg("Text copied to clipboard.");
    trackToolEvent("copy_result", { tool_id: "word-counter" });
  };

  const handleDownload = () => {
    if (!text) return;
    const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
    triggerBlobDownload(blob, "text-export.txt");
    setStatusMsg("Downloaded text file.");
    trackToolEvent("download", { tool_id: "word-counter", output_format: "txt" });
  };

  const handleCleanSpaces = () => {
    if (!text) return;
    setOriginal(text);
    const cleaned = normalizeExtraSpaces(text);
    setText(cleaned);
    setStatusMsg("Collapsed extra spaces and blank lines.");
    trackToolEvent("tool_success", { tool_id: "word-counter" });
  };

  useToolStage(text.trim() ? 2 : 0);

  return (
    <div className="space-y-6">
      <ImportNotice imported={imported} />
      <StatusAnnouncer message={statusMsg} />

      {/* Live Metrics Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {[
          { label: "Words", val: stats.words },
          { label: "Chars (with spaces)", val: stats.charactersWithSpaces },
          { label: "Chars (no spaces)", val: stats.charactersWithoutSpaces },
          { label: "Sentences", val: stats.sentences },
          { label: "Paragraphs", val: stats.paragraphs },
          {
            label: "Read / Speak",
            val: `${stats.readingTimeMinutes}m / ${stats.speakingTimeMinutes}m`,
          },
        ].map((metric) => (
          <div
            key={metric.label}
            className="rounded-none border border-[var(--theme-border)] bg-[var(--theme-surface-muted)]/55 p-3.5"
          >
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--theme-text-muted)]">
              {metric.label}
            </p>
            <p className="mt-1 text-xl sm:text-2xl font-bold font-mono text-[var(--theme-heading)]">
              {typeof metric.val === "number" ? metric.val.toLocaleString() : metric.val}
            </p>
          </div>
        ))}
      </div>

      <TextWorkspace
        value={text}
        onChange={setText}
        onClear={() => { setOriginal(null); setStatusMsg("Workspace cleared."); }}
        onLoadSample={() => {
          setOriginal(null);
          setText(SAMPLE_TEXT);
          setStatusMsg("Sample text loaded.");
        }}
        label="Text to measure"
        placeholder="Paste or type your text here for live word, character, sentence, and reading time counts..."
        rows={11}
      />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            disabled={!text}
            onClick={handleCleanSpaces}
            className="tool-btn tool-btn--ghost"
          >
            <Eraser className="w-4 h-4" aria-hidden="true" />
            <span>Remove extra spaces</span>
          </button>
          <button
            type="button"
            disabled={!text}
            onClick={() => void handleCopy()}
            className="tool-btn"
          >
            <Copy className="w-4 h-4" aria-hidden="true" />
            <span>Copy text</span>
          </button>
          <button
            type="button"
            disabled={!text}
            onClick={handleDownload}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-none border border-[var(--theme-border)] bg-[var(--theme-surface)] text-sm font-semibold disabled:opacity-45 cursor-pointer"
          >
            <Download className="w-4 h-4" aria-hidden="true" />
            <span>Download .txt</span>
          </button>
        </div>

        <Link
          href="/tools/token-counter"
          onClick={() =>
            trackToolEvent("ai_prep_cross_use", {
              source_tool_id: "word-counter",
              destination_tool_id: "token-counter",
            })
          }
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--swatch-sky)] no-underline hover:underline"
        >
          <Sparkles className="w-4 h-4" aria-hidden="true" />
          <span>Estimate LLM tokens</span>
          <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
        </Link>
      </div>

      <section className="tool-panel space-y-4" aria-label="Text cleanup">
        <h2 className="font-bold">Reviewable text cleanup</h2>
        <div className="grid sm:grid-cols-2 gap-3">
          <label className="tool-label">Operation<select className="tool-input" value={cleanup} onChange={e => setCleanup(e.target.value as CleanupOperation)}>
            <option value="deduplicate">Remove duplicate lines</option><option value="trim-lines">Trim each line</option><option value="remove-blank-lines">Remove blank lines</option><option value="upper">UPPERCASE</option><option value="lower">lowercase</option>
          </select></label>
          <label className="tool-label">Case-conversion locale<select className="tool-input" value={locale} onChange={e => setLocale(e.target.value)}><option value="en">English</option><option value="tr">Turkish</option><option value="de">German</option><option value="el">Greek</option></select></label>
        </div>
        <label className="block"><input type="checkbox" checked={caseSensitive} onChange={e => setCaseSensitive(e.target.checked)} /> Case-sensitive duplicate comparison (whitespace is significant)</label>
        <button className="tool-btn" disabled={!text} onClick={() => { setOriginal(text); const next = cleanupText(text, cleanup, locale, caseSensitive); setText(next); setStatusMsg(`Cleanup applied. ${text.split(/\r\n|\n|\r/).length - next.split(/\r\n|\n|\r/).length} lines removed.`); }}>Apply cleanup</button>
        {original !== null && <><label className="tool-label">Before cleanup<textarea className="tool-input" rows={4} readOnly value={original} /></label><button className="tool-btn tool-btn--ghost" onClick={() => { setText(original); setOriginal(null); setStatusMsg("Cleanup undone."); }}>Undo cleanup</button></>}
        <p className="tool-hint">Line operations preserve the detected line-ending style. Case conversion uses your chosen locale; no automatic Unicode normalization is applied.</p>
      </section>
      {/* How we count explainer */}
      <details className="rounded-none border border-[var(--theme-border)] bg-[var(--theme-surface-muted)]/35 p-4 text-xs sm:text-sm text-[var(--theme-text-muted)]">
        <summary className="font-semibold text-[var(--theme-text)] cursor-pointer">
          How we count words, characters &amp; reading time
        </summary>
        <ul className="mt-2.5 space-y-1.5 list-disc pl-5 leading-relaxed">
          <li>
            <strong>Words:</strong> Segmented via Unicode <code>Intl.Segmenter</code> word rules so
            contractions, accented letters, and CJK segments count reliably.
          </li>
          <li>
            <strong>Characters:</strong> Grapheme clusters so combined emojis count as one visible
            character rather than multiple UTF-16 code units.
          </li>
          <li>
            <strong>Reading / Speaking time:</strong> Estimated at 225 WPM reading and 130 WPM
            speaking.
          </li>
        </ul>
      </details>
    </div>
  );
}

