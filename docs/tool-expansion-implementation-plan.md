# Everyday Tools Hub: tool expansion implementation plan

Date: 27 November 2026  
Status: proposed implementation plan; no application implementation included.

## 1. Objective and scope

Expand the existing browser-local utility hub with all 12 recommended tools, plus the PDF and text workspace improvements and cross-tool workflows. Keep the current seven categories, visual system, account-free operation, honest accuracy labels, and audit-backed local-processing claims.

Current baseline: 16 published registry entries and corresponding dynamic components. Completing this scope adds 12 tool pages, bringing the published total to 28. Workspace improvements do not create additional tool pages. Counts must be derived from published registry entries rather than hard-coded.

This plan prioritizes product fit and engineering reuse. It does not assert measured search demand or guaranteed traffic. General PDF compression and layout-preserving PDF-to-Word conversion remain deferred follow-up candidates, outside these 12 tools.

## 2. Delivery sequence

| Phase | Deliverables | Dependency / exit condition |
| --- | --- | --- |
| 0 | Shared foundations, fixtures, draft registry entries, technical spikes | Cancellation, resource limits, dependency/license review, and prototype results documented |
| 1 | PDF to Image; PDF to Text; Text & JSON Diff; PDF organize improvements | Existing PDF/text regressions pass; exports verified independently |
| 2 | Image Metadata Inspector & Cleaner; CSV ↔ JSON; Crop/Rotate/Flip; text cleanup improvements | Metadata verification and CSV round trips pass; image coordinate mapping verified |
| 3 | Document to Markdown; HEIC converter; QR reader | Conversion and decoding corpus passes; ambiguous/unsupported inputs explained |
| 4 | Image OCR; File Hash; Timestamp & Time Zone Converter | OCR assets/device gates and DST/Unicode/hash corpus pass |
| 5 | Cross-tool handoffs, guide updates, final audits | Each published tool has its own completed audit and acceptance evidence |

Phases describe delivery order, not guaranteed dates. Small deterministic utilities in Phase 4 may be brought forward when their dependencies are ready. Do not make successful tools wait for unrelated high-effort prototypes. Preserve the existing registry `wave` meaning: use wave 2 for non-model additions and wave 3 for OCR; do not extend the union just to encode these delivery phases.

## 3. Shared implementation work

### 3.1 Reuse the current architecture

- Register metadata in `src/lib/tools/registry.ts`; lazy-load each workspace in `src/lib/tools/registry-loader.tsx`.
- Keep the generic route at `src/app/tools/[slug]/page.tsx`; avoid twelve duplicated route implementations.
- Reuse `ToolPageShell`, `ToolFlow`, `FileDropzone`, `FileQueue`, `CodeEditor`, `TextWorkspace`, `StatusAnnouncer`, and existing theme tokens where applicable.
- Add feature engines beside their tool components under `src/features/`; keep pure transformations independent of React.
- Reuse `src/features/pdf-tools/pdfProcessor.ts`, `runPdfWorker.ts`, `src/workers/pdf.worker.ts`, and the PDF.js setup in `usePdfPreview.ts`. Extract a shared PDF.js loading/session helper; keep thumbnail and full-resolution export caches separate.
- Reuse `imageProcessor.ts` and the image worker for supported raster operations. Factor orientation, dimensions, encoding, and resource cleanup into shared helpers.
- Extend `src/lib/file-processing/signatures.ts` for actual new formats; MIME/extension checks alone are insufficient.

### 3.2 Worker and resource contract

- Use job IDs and typed progress/success/error/cancel messages for new long-running engines. Ignore stale responses when inputs change.
- Implement cancellation by cooperative checks between items and worker termination where an operation cannot be interrupted. Cancel must release workers, canvases, image bitmaps, object URLs, and PDF sessions.
- Serialize large PDF page rendering and OCR pages; avoid decoding an entire batch simultaneously.
- Establish per-tool byte, page, pixel, output, and batch limits from representative desktop and lower-memory mobile tests. Initial targets below are proposals, not browser capacity claims.
- Define partial-success behavior: retain successful outputs and list failures by item; offer ZIP only for completed results.
- Keep heavy codecs, OCR language assets, parsers, and diff engines out of the home/directory initial bundle. Local processing does not imply offline availability before application/assets are loaded.

### 3.3 Metadata and publishing

- Add all new tools as drafts until functional, copy, accessibility, and network checks pass.
- Supply unique descriptions, supported formats, limitations, FAQs, accuracy explanations, related-tool IDs, and useful examples.
- Existing `scripts/validate-registry.ts` requires an audit for every published tool. Record a real audit date and method after inspection; never populate placeholder verification records.
- Filter related tools to published entries so drafts cannot surface as broken recommendations. Confirm direct draft URLs, sitemap, structured data, and LLM text routes do not advertise unfinished tools.
- Replace hard-coded tool counts in homepage/header/directory copy using a shared published-tool count. Update category descriptions and guide links as features become available.
- Use `exact` for deterministic byte/structural results; use `heuristic` for extraction, OCR, interpretation, or incomplete detection. Clearly separate exact measurements from heuristic findings within a result.

### 3.4 Dependency selection

Before adding a package, verify current documentation, license, transitive assets, Next.js compatibility, bundle size, maintenance, and browser support. Pin the selected version using the repository's chosen package manager; reconcile the existing npm/pnpm lockfile policy rather than updating both independently.

| Need | Candidate / approach | Decision gate |
| --- | --- | --- |
| PDF reading/rendering/writing and ZIP | Existing PDF.js, pdf-lib, JSZip | Reuse installed APIs before adding dependencies |
| Diff | A maintained diff library; structured JSON traversal | Bounded runtime, useful large-input behavior, Unicode handling |
| Metadata | Exifr for supported reads; format-specific writer/cleaner | Reader is not a cleaner; independently validate removed and retained fields |
| CSV | Papa Parse | Quoting, delimiters, duplicate headers, formula handling, worker behavior |
| DOCX | Mammoth plus HTML-to-Markdown conversion and sanitization | Browser prototype, semantic output, no remote-resource loading |
| HEIC | Browser/WASM HEIF decoder; assess heic2any and maintained alternatives | Codec/license review, real device files, orientation, memory limits |
| QR decoding | Native capability where supported plus lazy fallback decoder | Supported browsers and decode corpus; no automatic URL navigation |
| OCR | Tesseract.js with self-hosted approved worker/core/language assets | Download size, license, caching, mobile runtime, quality corpus |
| Hash | Web Crypto SHA-256; incremental worker implementation only if needed | Known vectors and explicit memory limits; do not invent a streaming hash |
| Time zones | Intl with Temporal capability detection/polyfill if justified | Correct wall-time resolution, DST ambiguity, supported browsers |

## 4. Tool specifications

### 4.1 PDF to JPG / PNG

- **Route/category:** `/tools/pdf-to-image`, `pdf-tools`.
- **Files:** add `PdfToImageTool.tsx` and `pdfRasterEngine.ts` in `src/features/pdf-tools/`; share PDF loading/page selection logic.
- **First release:** thumbnails; selected pages/ranges; JPEG or PNG; DPI/resolution; JPEG quality; individual downloads or ZIP; deterministic page filenames and progress.
- **Implementation:** render each chosen page with PDF.js at the requested pixel scale; flatten to white for JPEG; release page/canvas resources between exports. Limit pixels and cumulative outputs as well as input bytes.
- **Initial budget:** 50 MB input, 100 selected pages, 16 megapixels per rendered page, with an additional cumulative output cap established in Phase 0.
- **Acceptance:** page selection/order, rotations, mixed page sizes, transparency, output dimensions, encrypted/corrupt files, cancellation, mobile memory, and ZIP contents. Describe output as rendered images; exported images do not preserve selectable text.
- **Accuracy:** exact output sizes/dimensions; visual rendering subject to PDF.js/font support.

### 4.2 PDF to Text

- **Route/category:** `/tools/pdf-to-text`, `pdf-tools`.
- **Files:** `PdfToTextTool.tsx`, `pdfTextEngine.ts`; extracted text result includes page number and warnings.
- **First release:** selectable-text PDFs, page ranges, per-page preview, configurable page separators, TXT download/copy, empty-text-page warnings.
- **Implementation:** use PDF.js text content with position-aware line grouping; preserve raw extraction alongside optional reviewed cleanup. Do not silently remove repeated headers or join columns.
- **Initial budget:** 50 MB / 200 pages with text/output limits and cancellation.
- **Acceptance:** simple paragraphs, multiple columns, tables, ligatures, Unicode, mixed scanned/text pages, password errors, and no-text results. Multi-column/table ordering must carry a limitation rather than claim perfect reconstruction.
- **Accuracy:** heuristic reading order; no OCR in this first version. Link scanned-page users to OCR after that tool ships.

### 4.3 Text & JSON Diff Checker

- **Route/category:** `/tools/text-json-diff`, `developer-tools`; related from text and JSON pages.
- **Files:** new `src/features/diff-tools/TextJsonDiffTool.tsx` and `diffEngine.ts`; share visual primitives with `BeforeAfterViewer` where useful.
- **First release:** text/JSON modes, inline/side-by-side views, additions/removals, copy/export report, optional whitespace handling, strict JSON diagnostics.
- **Implementation:** line diff with optional word detail; JSON traversal by escaped JSON Pointer paths. Ignore object-key order in structural mode; preserve array order. Display added/removed/changed values without repairing either source.
- **Boundaries:** disclose JavaScript numeric precision; detect duplicate JSON keys and precision-sensitive values, then block structural comparison or use a lossless parser. Define exact input limits and offer plain text mode when structural interpretation is unsupported.
- **Acceptance:** reordered keys, null versus missing, arrays, escaped keys, CRLF/LF, Unicode, duplicate keys, large integers, invalid JSON, identical documents, and bounded-runtime cancellation.
- **Accuracy:** exact under documented comparison options and supported numeric representation.

### 4.4 Image Metadata Inspector & Cleaner

- **Route/category:** `/tools/image-metadata`, `image-tools`; related from AI Prep.
- **Files:** `ImageMetadataTool.tsx`, `metadataReader.ts`, `metadataCleaner.ts` under `src/features/image-tools/`.
- **First release:** JPEG/PNG/WebP inspection; grouped GPS, camera, timestamps, EXIF/IPTC/XMP fields; explicit privacy-removal choices; before/after verification and download.
- **Implementation:** inspect before modifying. For supported container formats, remove targeted metadata segments/chunks while preserving encoded image data and required rendering information. Normalize EXIF orientation before removing it when necessary; make any re-encoding explicit. Preserve color profiles by default.
- **Boundaries:** distinguish privacy metadata from provenance; do not promise C2PA verification. Warn when editing would invalidate a signature or remove supported provenance. Unsupported metadata means unknown, not absent. No watermark-removal feature.
- **Initial budget:** 25 MB per image; start single-file then add bounded batches once cleanup is verified.
- **Acceptance:** fixtures containing known GPS/EXIF/XMP/IPTC fields, orientation, ICC profiles, thumbnails, malformed metadata, unsupported fields, and provenance-bearing files. Reinspect using an independent parser; pixel appearance/orientation and retained fields must match declared behavior.
- **Accuracy:** exact parsed values for supported fields; heuristic/incomplete coverage explicitly labeled.

### 4.5 CSV ↔ JSON Converter

- **Route/category:** `/tools/csv-json-converter`, `developer-tools`.
- **Files:** new `src/features/data-tools/CsvJsonTool.tsx`, `csvJsonEngine.ts`.
- **First release:** CSV/TSV paste or file input, delimiter/header controls, table preview, JSON array-of-objects/arrays export, JSON-to-CSV, encoding choice where supported.
- **Implementation:** use a real CSV parser. Preserve strings by default; let users opt into column types. Explain nested JSON mapping and require an explicit flatten/stringify policy. Report ragged rows, invalid JSON shapes, empty/duplicate headers, and collisions without silent overwrites.
- **Boundaries:** offer spreadsheet-formula escaping for CSV exports; disclose changed values. Do not silently coerce large identifiers, leading zeros, empty strings, or nulls.
- **Initial budget:** 10 MB with paginated preview and a tested row/output cap; use worker parsing for larger accepted inputs.
- **Acceptance:** embedded commas/newlines/quotes, BOM, semicolon/TSV, duplicate headers, empty cells, Unicode, `00123`, large IDs, formulas, and documented round trips.
- **Accuracy:** exact within the selected mapping/type rules; list transformations.

### 4.6 Document to Markdown

- **Route/category:** `/tools/document-to-markdown`, `ai-prep-tools`.
- **Files:** new `src/features/ai-prep/document-markdown/DocumentMarkdownTool.tsx`, `docxMarkdownEngine.ts`, `pdfMarkdownEngine.ts`.
- **First release:** DOCX headings/lists/links/simple tables, source/result preview, Markdown download, conversion warnings, optional embedded-image ZIP. Add text-native PDF support after PDF-to-Text is stable.
- **Implementation:** DOCX → semantic intermediate structure → Markdown. Sanitize preview output and disable raw HTML/remote resource loads. Reuse PDF-to-Text for PDF input; heading/table inference is optional and must be labeled. Inspect DOCX ZIP entry count and expanded size before processing.
- **Boundaries:** show unsupported merged/nested tables, footnotes, text boxes, equations, and layout loss; keep source content available for comparison. Start without scanned-PDF OCR; add OCR handoff later.
- **Initial budget:** 20 MB DOCX, bounded expanded archive/images; PDF budget inherited from extraction.
- **Acceptance:** headings, ordered/nested lists, links, tables, embedded images, non-Latin text, hostile links/HTML, malformed/oversized ZIPs, and mixed-layout PDFs.
- **Accuracy:** heuristic document conversion. Token counts and chunking reuse the existing token tool rather than duplicate its engine.

### 4.7 HEIC to JPG / PNG

- **Route/category:** `/tools/heic-to-jpg`, `image-tools`; one page supports both JPEG and PNG.
- **Files:** `HeicConverterTool.tsx`, `heicDecoder.ts`; lazy codec worker under `src/workers/` as needed.
- **First release:** HEIC/HEIF file detection, preview after decoding, JPEG/PNG choice, quality/background options, per-file/batch ZIP downloads.
- **Implementation:** decode locally with the prototype-selected codec, then reuse the image encoder. Start with the primary still image. Detect multi-image containers and explain unsupported sequences, depth/HDR, or auxiliary images rather than silently claiming full preservation.
- **Initial budget:** 20 MB per file, five files per batch, serialized decoding and a pixel cap validated on mobile.
- **Acceptance:** actual phone files, portrait orientation, wide-gamut/HDR appearance, metadata behavior, truncated files, unsupported variants, huge dimensions, and tab recovery after cancellation.
- **Accuracy:** exact output measurements; disclose conversion/color changes and metadata loss. Codec quality and license gate precedes publishing.

### 4.8 Image Crop, Rotate & Flip

- **Route/category:** `/tools/image-cropper`, `image-tools`.
- **Files:** `ImageCropperTool.tsx`, crop coordinate helpers; extend `ImageTaskOptions` and worker operations without changing existing resize defaults.
- **First release:** free crop, common/custom ratios, numeric crop coordinates, 90-degree/arbitrary rotation, flips, reset, JPEG/PNG/WebP output.
- **Implementation:** normalize source orientation; keep an explicit transform order and map preview coordinates back to source pixels. Use full-resolution source pixels for export; apply transparency/background fill consistently.
- **Initial budget:** 25 MB, one image; reuse tested output pixel limits.
- **Acceptance:** portrait/landscape sources, EXIF orientations, zoom/device-pixel ratios, combined crop/flip/rotation, transparent output, numeric keyboard controls, and exact exported bounds.
- **Accuracy:** exact geometry after documented pixel rounding; interpolation affects appearance.

### 4.9 QR Code Reader

- **Route/category:** `/tools/qr-code-reader`, `qr-tools`.
- **Files:** `QrReaderTool.tsx`, `qrDecodeEngine.ts` in `src/features/qr-tools/`.
- **First release:** image upload/paste, decoded text, payload classification (URL/Wi-Fi/vCard/text), copy, explicit open action for approved URL schemes, generator link.
- **Implementation:** capability-detect a native decoder and include a lazy fallback. Decode resized/original variants with bounded retries and identify multiple-code behavior. Clearly report unsupported or unreadable images.
- **Boundaries:** never navigate automatically or render payloads as HTML. Display destination host and raw payload; decoded does not mean trusted. No camera permission in the first release; camera support can follow separately.
- **Initial budget:** 20 MB image and tested decoded-pixel limit.
- **Acceptance:** codes produced by the existing generator, rotated/blurred/low-contrast images, Wi-Fi escaping, Unicode/vCard, multiple codes, invalid payloads, and fallback browser coverage.
- **Accuracy:** exact returned decoded payload; classification is a convenience.

### 4.10 Image to Text / OCR

- **Route/category:** `/tools/image-to-text`, `ai-prep-tools`; link from image/PDF categories.
- **Files:** new `src/features/ai-prep/ocr/ImageToTextTool.tsx`, `ocrEngine.ts`, asset manifest, lazy worker integration.
- **First release:** printed-text JPEG/PNG/WebP, explicit language choice, asset download size/consent, progress/cancel, editable recognized text, TXT copy/download.
- **Implementation:** self-host approved worker/WASM/language assets; reuse one worker across a bounded queue; cache assets with a visible clear-cache option. Preserve raw recognition and separate manual edits. Add scanned PDF rendering page by page after image OCR meets the quality gate.
- **Initial budget:** one image up to 15 MB and a tested pixel cap; PDF OCR initially at most 10 selected pages if enabled. Language packs load only when chosen.
- **Boundaries:** no handwriting, perfect layout/table extraction, or guaranteed accuracy claims. Confidence is an engine score, not a probability of correctness. Advertise a language only after a representative corpus passes review.
- **Acceptance:** clean/rotated/noisy scans, small fonts, supported languages, offline-after-cache behavior, failed/cancelled asset downloads, low-memory devices, and PDF resource cleanup. Publish measured character/word error rates for the corpus and define the release threshold before evaluation.
- **Accuracy:** heuristic; registry processing `local-model`, with real model/asset size and license metadata.

### 4.11 File Hash & Checksum Checker

- **Route/category:** `/tools/file-hash-checker`, `developer-tools`.
- **Files:** `FileHashTool.tsx`, `hashEngine.ts` under a new `src/features/hash-tools/` directory.
- **First release:** SHA-256 file hashing, progress where available, expected digest validation, case-insensitive hex comparison, copy/download result, two-file digest comparison.
- **Implementation:** use Web Crypto with a conservative file cap, or a verified incremental worker library for larger files after benchmarking. `subtle.digest` takes the complete input; reading chunks does not make it incremental. Terminate bounded workers for cancellation if needed.
- **Initial budget:** 100 MB for whole-buffer hashing, reduced if mobile tests require it. Never hash chunks separately and concatenate their digests.
- **Acceptance:** published SHA-256 vectors, empty and binary files, chunk boundaries if incremental, malformed expected digests, exact mismatch reporting, large-file limits, and reset cleanup.
- **Accuracy:** exact SHA-256. State that matching a checksum confirms matching digest values, not file authenticity or absence of malware.

### 4.12 Unix Timestamp & Time Zone Converter

- **Route/category:** `/tools/timestamp-timezone-converter`, `date-calculators`.
- **Files:** `TimestampTimezoneTool.tsx`, `timezoneEngine.ts` under `src/features/date-tools/`.
- **First release:** explicit seconds/milliseconds selection, timestamp ↔ instant conversion, ISO output, named source/target zones, offset and date-shift display, copyable results.
- **Implementation:** separate instants from local wall-clock times. Use Intl for zone formatting and a tested Temporal implementation if required for wall-time resolution. For repeated DST times require earlier/later choice; reject nonexistent times with an explanation. Show the selected zone and current runtime's time-zone-data limitation.
- **Boundaries:** validate supported ranges and integer precision; never infer seconds/milliseconds without confirmation. Localized display must not be reparsed as a machine timestamp.
- **Acceptance:** epoch zero, negative timestamps, milliseconds, invalid/overflow input, leap days, half/quarter-hour zones, DST gaps/repeats, cross-date conversion, and device-zone independence.
- **Accuracy:** exact within supported precision and the runtime time-zone database; no scheduling guarantee for future rule changes.

## 5. Improvements to existing workspaces

### PDF organization

Extend the current Split PDF workspace with rotate, delete, and reorder controls; preserve `/tools/split-pdf`. Use a shared selection model of source page IDs, retained order, and rotations, with undo/reset and keyboard-accessible controls. Extend `pdfProcessor.ts` and the worker request union with a typed organize action. Block deleting every page; explain digital-signature/form implications. Verify exported order, rotations, page sizes, and count with an independent PDF reader. Existing extraction behavior remains covered by regressions.

### Text cleanup

Add case conversion, duplicate-line removal, trimming, and blank-line controls to the word-counter workspace. Make whitespace, comparison case, and line-ending rules explicit. Show before/after and removed-line counts; retain original text and undo/reset. Locale-sensitive case conversion needs a documented locale choice. Do not normalize Unicode, punctuation, or hidden characters without an explicit operation.

## 6. Cross-tool workflows

- **Document → AI input:** PDF-to-Text/Document-to-Markdown → hidden-character inspection → redaction → token/context calculator.
- **Application image:** crop/rotate → resize/photo-signature tool → compress → inspect exact dimensions and bytes.
- **Structured data:** CSV ↔ JSON → JSON validation/repair → structural diff.
- **QR:** generate → read/test the exported code.

Implement handoffs after individual tools stabilize. Use an in-memory, typed, short-lived session store in the persistent application layout; navigate with the existing client-side links. Transfer only after explicit user action. Never place content in URLs, query strings, localStorage, analytics, or logs. Define copy-versus-move semantics, byte caps, expiry, clear/reset, and file/Blob cleanup. Receiving tools show an imported-state notice; refresh/deep links must work with empty state. Keep copy/download available when a handoff cannot be completed.

## 7. Verification and release gates

### Engine tests

Add behavior-focused tests only for new transformations and edge cases: PDF extraction/export/organization; diff semantics; metadata removal; CSV mapping; Markdown conversion; crop transforms; QR decoding; hash vectors; time-zone resolution. Use synthetic metadata and text rather than real personal records. HEIC/OCR fixtures require redistribution permission and documented expected results.

### Browser checks

Extend `tests/e2e/hub.spec.ts` or split by feature family. Cover a successful task, invalid/unsupported input, download/copy, reset, repeat operation, cancellation for heavy tools, keyboard use, and mobile layout. Run relevant Chromium/Firefox/WebKit checks; use a real lower-memory phone for codecs and OCR. Test production build navigation, initial HTML, hydration, lazy loading, and Suspense boundaries; browser-only modules must not execute during server rendering.

### Privacy and content checks

Inspect network traffic after entering synthetic inputs and processing files. Only documented application/asset downloads may occur; files, pasted values, filenames, metadata, hashes, QR payloads, and output must not be uploaded. Include cross-tool handoffs and OCR asset fetches. Existing `sanitizeAnalyticsPayload` blocks known sensitive names but does not enforce a complete key allowlist; harden it before adding new event properties, and cover nested/unknown-field rejection. Do not add tracking properties containing user content.

### Required commands at implementation time

Run relevant unit/E2E suites during each phase. Before publishing a batch run `npm run validate:registry`, `npm run validate:copy`, `npm run lint`, `npm run typecheck`, `npm test`, `npm run build`, and the affected Playwright suite. Run `npm run seo:audit` for directory/route/metadata changes. Investigate failures and capture material pre-existing issues; do not mark a tool complete solely because it compiles.

### Completion definition per tool

1. Functional engine and accessible workspace meet the specification and measured limits.
2. Outputs pass independent format/parser/viewer checks where applicable.
3. Error, reset, cancellation, and resource cleanup behavior is verified.
4. Accuracy, unsupported cases, asset behavior, and limitations are visible to the user.
5. Metadata, category links, published counts, sitemap, and guides are consistent.
6. Network audit passes, then the actual audit record is added and status changes from draft to published.

## 8. Planning estimates and checkpoints

Rough focused engineering estimates, including tool-specific checks but excluding shared foundation and final cross-browser release work: PDF-to-Image 2–4 days; PDF-to-Text 2–4; Diff 3–5; Metadata 5–8; CSV 3–5; Document-to-Markdown 5–9; HEIC 4–7; Crop 3–5; QR Reader 2–4; OCR 6–10; Hash 1–3; Timestamp/Time Zones 3–5. These are provisional estimates, not a delivery commitment; re-estimate after Phase 0. Metadata, HEIC, PDF structure extraction, and OCR have the greatest uncertainty.

Checkpoint after each phase: review task completions, error categories, mobile usability, output quality, bundle/resource cost, and cross-tool usage using content-free metrics. Adjust implementation order using observed demand without dropping the stated scope silently.

## 9. Technical references

Candidates must be rechecked when implementation starts; these links document feasibility, not completed audits or selected dependencies.

- PDF.js examples: https://mozilla.github.io/pdf.js/examples/
- PDF.js text extraction example: https://github.com/mozilla/pdf.js/blob/master/examples/node/getinfo.mjs
- Papa Parse documentation: https://www.papaparse.com/docs.html
- Exifr: https://github.com/MikeKovarik/exifr
- Mammoth: https://github.com/mwilliamson/mammoth.js
- HEIC decoder candidate: https://github.com/alexcorvi/heic2any
- Tesseract.js scope and browser support: https://github.com/naptha/tesseract.js
- Tesseract PDF limitations: https://github.com/naptha/tesseract.js/blob/master/docs/faq.md

No source changes, dependency installation, commits, pushes, or deployments are authorized by this planning document itself. Implementation begins upon a subsequent instruction to implement the plan.
