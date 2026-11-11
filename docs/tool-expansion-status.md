> 1 December 2026: the ten ready tools are now **published**. A production build passes with and without `TOOL_EXPANSION_PREVIEW`, and `tests/e2e/expansion.spec.ts` (6 tests, including a new OCR test) passes against the production server with zero uploads and zero external requests; that run is recorded as each tool's network audit. OCR now starts the Tesseract worker from the page instead of a nested worker, which failed to load in Chromium. HEIC and QR Reader remain drafts. Two pre-existing `hub.spec.ts` failures remain: homepage category-card colour contrast (WCAG AA) and the redactor not detecting the synthetic `demo_api_key_…` sample.

> Latest update: Image to Text / OCR now works locally with self-hosted Tesseract.js 7.0.0, runtime 7.0.0, and English data 1.0.0. All three official npm archives were downloaded through the browser and verified against registry SHA-512 metadata. Recognition, edited text download, and cropper custom-ratio/rotation/filter/resize exports were manually verified on localhost. There are now 26 discoverable tools in development (16 published + 10 ready drafts). Only HEIC and QR Reader still need optional assets. The cropper also includes custom ratios, exact rotation, undo/redo, grayscale, brightness, contrast, saturation, output dimensions, and quality controls.


# Tool expansion implementation status

27 November 2026. Changes are local; no commit, push, or deployment was made.

## What is available in source

Ten working implementation candidates have engines, input controls, result handling, and unit/render tests. They remain **drafts**, because production browser/network audits could not run in this environment. They are excluded from the public directory, published counts, sitemap, and machine-readable tool lists. Draft previews have a noindex directive and a visible preview notice.

| Tool | Direct preview path | Current implementation |
| --- | --- | --- |
| PDF to Image | `/tools/pdf-to-image` | Ranges, DPI/format/quality, serial rendering, individual/ZIP output, partial failures, cancellation |
| PDF to Text | `/tools/pdf-to-text` | Selectable text extraction, ranges, optional page markers, scanned-page warnings |
| Text & JSON Diff | `/tools/text-json-diff` | Bounded worker comparison, highlighted line diff, structural JSON paths, duplicate-key/unsafe-number checks |
| Image Metadata | `/tools/image-metadata` | JPEG/PNG/WebP container inspection, selected EXIF fields, supported block removal, output rescan, provenance/orientation guards |
| CSV ↔ JSON | `/tools/csv-json-converter` | Quoted/newline/delimiter handling, string preservation, table preview, optional formula escaping, worker execution |
| Document to Markdown | `/tools/document-to-markdown` | DOCX headings, bullet lists, basic tables; PDF text with page markers; bounded streamed XML decompression |
| Image Crop/Rotate/Flip | `/tools/image-cropper` | Oriented source preview, crop overlay, numeric/preset crop bounds, rotation/flips, output preview and export |
| File Hash | `/tools/file-hash-checker` | SHA-256 worker hashing, expected digest and second-file comparison, cancellation |
| Image to Text / OCR | `/tools/image-to-text` | Self-hosted English OCR, progress/cancel, editable text, TXT copy/download and text handoffs |
| Timestamp/Time Zones | `/tools/timestamp-timezone-converter` | Explicit units, instant formatting, wall-clock resolution, DST gaps/repeats, browser zone rules |

Additional work: Split PDF now supports page reordering, rotation, removal, and organization undo. Word Counter includes case conversion, deduplication, trimming, blank-line removal, before/after review, and undo. Text/image output handoffs use tab memory only, have a 25 MB limit and two-minute expiry, and connect to existing tools. Analytics now reject unknown property keys as well as nested content. Published tool counts derive from registry status.

## Local review

From this checkout, start the development server with:

```bash
TOOL_EXPANSION_PREVIEW=true npm run dev
```

Open the direct paths above on the local origin printed by Next.js. Draft tools deliberately do not appear in the ordinary directory. Do not enable the preview flag on a production deployment. No authentication boundary is implied by this convenience flag; it is for a local development server only.

## Two tools still blocked

The components and self-hosted adapters below are staged, but **not operational or release-ready without the missing assets and further verification**:

| Tool | Preview path | Required next work |
| --- | --- | --- |
| HEIC converter | `/tools/heic-to-jpg` | Install/review a compatible decoder; produce a CSP-compatible standalone build; move decoding into a cancellable worker; test actual HEIC/HDR/orientation fixtures and memory limits |
| QR reader | `/tools/qr-code-reader` | Install/review jsQR and copy its local build; test payloads, rotated/blurred images, browser compatibility, and network behavior |

The environment cannot resolve `registry.npmjs.org`; attempted package installation therefore could not complete. No new npm dependencies were installed. OCR uses integrity-verified vendored release assets; the other nine implementations use the existing dependencies.

`npm run prepare:tool-assets -- qr` and `npm run prepare:tool-assets -- ocr` copy already-installed packages to self-hosted paths; the script does not fetch packages or publish tools. Run only after installing reviewed, pinned versions and verifying package layouts. The OCR preparation command verifies the shipped asset checksums without needing installed npm packages. QR preparation still reports missing jsQR. HEIC's default standalone build can conflict with the current CSP; use a compatible build rather than weakening the CSP. Preserve applicable licenses and source/redistribution requirements. OCR asset byte counts and registry asset metadata must reflect actual installed files before release.

## Verification performed

- **31 new tests pass** across `expansion.test.ts` and `expansion-ui.test.ts`: CSV edge cases, JSON comparison/numeric guards, DST behavior, SHA-256 vectors, PDF page organization, EXIF/orientation/provenance checks, bounded DOCX inflation, Markdown conversion, crop geometry, text cleanup, analytics allowlisting, handoff size limits, and server rendering all twelve workspaces.
- Type checking and ESLint were run; see final task response for the latest result.
- Registry and banned-copy validation pass when invoked through `node --import tsx`.
- A browser-target bundle of the tool loader and expansion worker compiles with the installed esbuild binary. This is a compilation check, not a Next.js production-build or browser-runtime audit.
- The last full-suite run retained one pre-existing failure in `tests/unit/detectorsCorpus.test.ts`: the synthetic `demo_api_key_…` sample is expected to match a detector whose patterns do not include that format. Detector implementation and corpus were left unchanged.

## Checks blocked by this environment

- `npm run build` stops in the existing tsx CLI's IPC initialization with `listen EPERM`. Directly invoking Next's webpack build also stops because a spawned TypeScript `--showConfig` process is denied (`spawnSync … EPERM`).
- Playwright's configured production web server cannot start here; the new E2E suite was written but could not execute. Browser runtime behavior, download checks, accessibility, hydration/Suspense, network inspection, and mobile/device tests are **not verified**.
- The HTTP SEO audit needs a running local server and remains pending.

After environment access is restored:

```bash
TOOL_EXPANSION_PREVIEW=true npm run build
TOOL_EXPANSION_PREVIEW=true npm run test:e2e -- tests/e2e/expansion.spec.ts
```

Run the existing browser suite, keyboard/accessibility/mobile checks, and `npm run seo:audit` against a separately running server as well. The new suite includes download, extraction, handoff, worker, invalid-input and noindex scenarios with content-free request monitoring; passing it is part of the audit, not a replacement for browser/device review.

## Remaining acceptance work before publication

1. Finish browser/network/accessibility/device checks and fix any discovered failures. Add genuine audit records, then change only passing tools to published.
2. Verify metadata output with independent parsers and visual fixtures (including ICC/GPS/XMP/IPTC and malformed cases). The current reader covers selected EXIF fields, not every metadata value; unknown metadata/provenance can remain.
3. Broaden the PDF/DOCX corpus for multilingual text, tables and complex layouts. DOCX conversion currently retains hyperlink labels but not URL targets, and uses bullets rather than original numbering/nesting; embedded images, footnotes and equations are omitted. PDF-to-Markdown does not infer heading/table structure.
4. Benchmark memory limits and add richer PDF page selection previews, additional crop interaction/accessibility refinements, and cross-browser format/color validation where needed. New PDF exporters currently use typed page ranges rather than thumbnails.
5. Complete the two dependency-blocked tools above and their quality/device gates. Do not treat adapter source alone as a completed tool.
6. Update category guidance and supporting guides when tools are actually published, then rebuild without the preview flag and confirm published counts/SEO output.
