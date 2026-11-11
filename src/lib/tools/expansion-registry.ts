import type { ToolCategory, ToolDefinition } from "./types";
interface Entry {
    id: string;
    name: string;
    category: ToolCategory;
    description: string;
    formats: string[];
    limits: string[];
    related: string[];
    heuristic?: boolean;
    blocked?: boolean;
}
const entries: Entry[] = [
    { id: "pdf-to-image", name: "PDF to JPG / PNG", category: "pdf-tools", description: "Render selected PDF pages as JPEG or PNG, with DPI controls and ZIP export.", formats: ["PDF", "JPEG", "PNG"], limits: ["50 MB input; up to 100 selected pages; 16 million pixels per page and 100 MB total output.", "Rendered images do not preserve selectable text; unsupported fonts may affect appearance."], related: ["jpg-to-pdf", "split-pdf", "pdf-to-text"] },
    { id: "pdf-to-text", name: "PDF to Text", category: "pdf-tools", description: "Extract selectable text from PDF pages locally, with page markers and scan warnings.", formats: ["PDF", "TXT"], limits: ["50 MB input; up to 200 selected pages and two million output characters.", "Scanned pages have no selectable text. Tables and multi-column reading order need manual review."], related: ["document-to-markdown", "hidden-text-scanner", "pii-redactor", "token-counter"], heuristic: true },
    { id: "text-json-diff", name: "Text & JSON Diff Checker", category: "developer-tools", description: "Compare text lines or JSON structure with explicit additions, removals, and changed paths.", formats: ["Text", "JSON", "Diff"], limits: ["Text: 100,000 characters per side and one million line pairs; JSON: 200,000 characters and 100 nesting levels.", "JSON comparison rejects duplicate keys and unsafe integers; decimals use JavaScript precision. Text mode normalizes line endings."], related: ["json-formatter", "llm-json-repair", "csv-json-converter"] },
    { id: "image-metadata", name: "Image Metadata Inspector & Cleaner", category: "image-tools", description: "Inspect known metadata blocks and selected EXIF fields; remove supported metadata with a verification report.", formats: ["JPEG", "PNG", "WebP"], limits: ["25 MB per image. Inspection is incomplete and does not validate C2PA signatures.", "Cleaning is blocked for detected provenance, unreadable EXIF, or non-normalized orientation. Unknown metadata may remain."], related: ["image-converter", "image-cropper", "image-compressor"], heuristic: true },
    { id: "csv-json-converter", name: "CSV ↔ JSON Converter", category: "developer-tools", description: "Convert CSV or TSV to JSON and back while preserving strings, quoted fields, and leading-zero identifiers.", formats: ["CSV", "TSV", "JSON"], limits: ["10 MB / 100,000 rows. Duplicate headers, ragged rows, and nested JSON values are rejected.", "Null and missing values export as empty CSV cells. Formula escaping optionally prefixes apostrophes."], related: ["json-formatter", "text-json-diff"] },
    { id: "document-to-markdown", name: "Document to Markdown", category: "ai-prep-tools", description: "Extract DOCX headings, bullets, and simple tables as Markdown, or PDF text with page markers.", formats: ["DOCX", "PDF", "Markdown"], limits: ["20 MB input. DOCX archives: 2,000 entries, 10 MB per expanded entry / 40 MB expanded total.", "Images, text boxes, equations, and footnotes are omitted; list numbering, complex tables, and PDF layouts are approximate."], related: ["pdf-to-text", "token-counter", "pii-redactor"], heuristic: true },
    { id: "heic-to-jpg", name: "HEIC to JPG / PNG", category: "image-tools", description: "Convert a primary HEIC still image locally to JPEG or PNG with batch output.", formats: ["HEIC", "HEIF", "JPEG", "PNG"], limits: ["20 MB per file; five files; 16 million decoded pixels.", "Codec assets and device verification are pending. HDR, auxiliary images, and animation are not preserved."], related: ["image-converter", "image-compressor"], blocked: true },
    { id: "image-cropper", name: "Image Crop, Rotate & Flip", category: "image-tools", description: "Crop with preset or custom ratios, rotate by any angle, adjust colors, resize output, and export JPEG, PNG, or WebP.", formats: ["JPEG", "PNG", "WebP"], limits: ["25 MB input; 16 million decoded/output pixels; output sides up to 8000 pixels; one image at a time.", "Re-encoding removes metadata and can change colors. Animated inputs become a still frame."], related: ["image-resizer", "photo-signature-resizer", "image-compressor", "image-metadata"] },
    { id: "qr-code-reader", name: "QR Code Reader", category: "qr-tools", description: "Read QR payloads from an image, inspect their raw contents, and open links only by choice.", formats: ["JPEG", "PNG", "WebP", "QR"], limits: ["20 MB image; 16 million decoded pixels.", "Cross-browser decoder assets are pending. Decoded payloads are not a trust verdict."], related: ["qr-code-generator"], blocked: true },
    { id: "image-to-text", name: "Image to Text / OCR", category: "ai-prep-tools", description: "Recognize printed English text on your device using explicitly downloaded local OCR assets.", formats: ["JPEG", "PNG", "WebP", "TXT"], limits: ["15 MB input; 16 million pixels; printed English only.", "Check the recognized text before using it. Handwriting, tables, complex layouts and languages other than English are unsupported."], related: ["pdf-to-text", "image-cropper", "pii-redactor", "token-counter"], heuristic: true },
    { id: "file-hash-checker", name: "File Hash & Checksum Checker", category: "developer-tools", description: "Calculate SHA-256 locally and compare an expected checksum or a second file.", formats: ["Any file", "SHA-256"], limits: ["100 MB per file; whole-buffer hashing in a worker.", "Matching digests do not verify authenticity or absence of malware."], related: ["json-formatter"] },
    { id: "timestamp-timezone-converter", name: "Unix Timestamp & Time Zone Converter", category: "date-calculators", description: "Convert Unix seconds or milliseconds and resolve local times across named zones, including DST ambiguity.", formats: ["Unix seconds", "Unix milliseconds", "ISO date/time", "IANA zones"], limits: ["Wall-clock conversion supports 1970–2100. Timestamp values must fit the JavaScript Date range.", "Nonexistent local times are rejected; repeated times require a choice. Zone rules depend on this browser’s database."], related: ["date-difference-calculator", "age-calculator"] },
];
interface Seo { title: string; description: string; keywords: string[]; faqs: { question: string; answer: string }[] }
/** Search-facing copy: titles lead with the phrase people search for; every claim matches the tool's behaviour. */
const SEO: Record<string, Seo> = {
    "pdf-to-image": {
        title: "PDF to JPG Converter — Free, High Quality, No Upload",
        description: "Convert PDF pages to JPG or PNG images at up to 300 DPI. Choose page ranges and download single images or a ZIP. Free, in your browser, no upload.",
        keywords: ["pdf to jpg", "pdf to png", "pdf to image", "convert pdf to jpg", "pdf to jpg high quality", "pdf page to image"],
        faqs: [
        { question: "How do I convert only some pages of a PDF to JPG?", answer: "Type the pages you want, such as 1-3, 5, in the page box. Leave it blank to convert every page." },
        { question: "What DPI should I choose?", answer: "144 DPI suits screens and sharing. Use 300 DPI for printing or small text. Higher DPI creates larger files." },
        { question: "Is my PDF uploaded?", answer: "No. The PDF is rendered in your browser on this device and is never sent to a server. You can confirm this in your browser's network panel." },
        ],
    },
    "pdf-to-text": {
        title: "PDF to Text — Copy Text from a PDF Online, Free",
        description: "Extract text from PDF files in your browser. Choose page ranges, add page markers, and download a TXT file. Free, no upload. Scanned pages are flagged.",
        keywords: ["pdf to text", "extract text from pdf", "copy text from pdf", "pdf to txt", "convert pdf to text"],
        faqs: [
        { question: "Why is no text found on some pages?", answer: "Those pages are probably scanned images with no text layer. Save the page as an image with PDF to JPG, then use Image to Text (OCR)." },
        { question: "Does it keep tables and columns?", answer: "Text is extracted in reading order as plain text. Tables and multi-column layouts may need tidying, so check the result against the original." },
        { question: "Is my PDF uploaded?", answer: "No. Text is extracted in your browser on this device and is never sent to a server. You can confirm this in your browser's network panel." },
        ],
    },
    "text-json-diff": {
        title: "Diff Checker — Compare Text & JSON Online, Free",
        description: "Compare two texts line by line, or two JSON documents by structure while ignoring key order. Added, removed and changed lines are highlighted. No upload.",
        keywords: ["diff checker", "compare text", "text compare", "json diff", "compare json", "online diff tool", "find difference between two texts"],
        faqs: [
        { question: "Does the JSON comparison ignore key order?", answer: "Yes. In JSON mode, objects are compared by key, so {\"a\":1,\"b\":2} and {\"b\":2,\"a\":1} match. Array order still matters." },
        { question: "Can it ignore spaces?", answer: "Yes. In text mode, turn on 'Ignore text whitespace differences' to treat lines that differ only in spacing as the same." },
        { question: "Is my text uploaded?", answer: "No. The comparison runs in your browser on this device and is never sent to a server. You can confirm this in your browser's network panel." },
        ],
    },
    "image-metadata": {
        title: "EXIF Viewer & Remover — Check and Remove Photo Metadata",
        description: "View EXIF data such as camera, date taken and GPS location in JPG, PNG and WebP photos, and remove supported metadata before sharing. Free, no upload.",
        keywords: ["exif viewer", "remove exif data", "photo metadata remover", "remove gps from photo", "check photo location data", "image metadata viewer"],
        faqs: [
        { question: "Can someone find my location from a photo?", answer: "Yes, if the photo contains GPS coordinates in its EXIF data, which many phones add by default. Inspect the photo here to see whether GPS fields are present." },
        { question: "How do I remove location data from a photo?", answer: "Choose the photo, tick 'Also remove supported metadata', and download the cleaned copy. The tool rescans the result to confirm the removed blocks are gone. Some unknown metadata can remain." },
        { question: "Is my photo uploaded?", answer: "No. The photo is read in your browser on this device and is never sent to a server. You can confirm this in your browser's network panel." },
        ],
    },
    "csv-json-converter": {
        title: "CSV to JSON Converter (and JSON to CSV) — Free Online",
        description: "Convert CSV or TSV to JSON and JSON back to CSV, keeping leading zeros, quoted commas and line breaks. Preview the table, then copy or download.",
        keywords: ["csv to json", "json to csv", "csv to json converter", "tsv to json", "convert csv to json online"],
        faqs: [
        { question: "Will it keep leading zeros like 00123?", answer: "Yes. Values stay as text, so IDs, phone numbers and postcodes keep their leading zeros." },
        { question: "Can I convert JSON with nested objects to CSV?", answer: "Not directly. CSV is flat, so nested objects and arrays are rejected. Flatten them first, or keep only top-level fields." },
        { question: "Is my data uploaded?", answer: "No. The conversion runs in your browser on this device and is never sent to a server. You can confirm this in your browser's network panel." },
        ],
    },
    "document-to-markdown": {
        title: "Word to Markdown Converter — DOCX & PDF to Markdown",
        description: "Convert Word (DOCX) documents to Markdown with headings, lists and tables, or extract PDF text with page markers. Ready for ChatGPT or docs. No upload.",
        keywords: ["docx to markdown", "word to markdown", "convert word to markdown", "pdf to markdown", "document to markdown"],
        faqs: [
        { question: "Why convert a document to Markdown before using ChatGPT?", answer: "Markdown keeps headings, lists and tables as plain text, which AI models read reliably and which uses fewer tokens than copying from a formatted document." },
        { question: "What is not converted?", answer: "Images, text boxes, equations and footnotes are left out, and list numbering becomes bullets. PDFs are converted as text with page markers." },
        { question: "Is my document uploaded?", answer: "No. The document is converted in your browser on this device and is never sent to a server. You can confirm this in your browser's network panel." },
        ],
    },
    "image-cropper": {
        title: "Crop Image Online — Rotate, Flip & Resize, Free",
        description: "Crop photos to any ratio such as 1:1, 16:9, 4:5 or custom, rotate by any angle, flip, adjust brightness and resize. Export JPG, PNG or WebP. No upload.",
        keywords: ["crop image", "crop image online", "image cropper", "rotate image", "flip image", "crop photo to square", "crop image for instagram"],
        faqs: [
        { question: "How do I crop a photo to a square?", answer: "Choose the 1:1 aspect ratio, drag the crop box to the part you want, then select Crop and export." },
        { question: "Can I straighten a tilted photo?", answer: "Yes. Use the Straighten slider or type an exact angle, then crop away the empty corners." },
        { question: "Is my image uploaded?", answer: "No. The image is edited in your browser on this device and is never sent to a server. You can confirm this in your browser's network panel." },
        ],
    },
    "image-to-text": {
        title: "Image to Text Converter (OCR) — Free, No Upload",
        description: "Extract text from images, screenshots and photos of documents with OCR that runs in your browser. Edit the result, then copy or download. Printed English.",
        keywords: ["image to text", "ocr online", "extract text from image", "picture to text", "screenshot to text", "jpg to text", "photo to text"],
        faqs: [
        { question: "Which images work best?", answer: "Clear, well-lit photos or screenshots of printed text. Crop away the background and straighten the image first for better results." },
        { question: "Does it read handwriting or other languages?", answer: "No. It recognizes printed English text. Handwriting, tables and other languages are not supported yet." },
        { question: "Is my image uploaded?", answer: "No. The OCR engine and English language data (up to 12 MB) download from this site the first time, and the image is recognized in your browser. It is never uploaded." },
        ],
    },
    "file-hash-checker": {
        title: "SHA-256 Checksum Checker — Verify a File Hash Online",
        description: "Calculate a file's SHA-256 hash and check it against the checksum from a download page, or compare two files. Free, files up to 100 MB, no upload.",
        keywords: ["sha256 checksum", "sha256 checker", "verify file hash", "file checksum", "check sha256 online", "compare two files"],
        faqs: [
        { question: "How do I verify a download with SHA-256?", answer: "Choose the downloaded file, paste the SHA-256 checksum from the download page, and select Calculate. You'll see whether they match. Lines copied from sha256sum output also work." },
        { question: "Does a matching checksum mean the file is free of malware?", answer: "No. It only shows the file is identical to the one the checksum was made from. Make sure the checksum itself comes from a source you trust." },
        { question: "Is my file uploaded?", answer: "No. The file is hashed in your browser on this device and is never sent to a server. You can confirm this in your browser's network panel." },
        ],
    },
    "timestamp-timezone-converter": {
        title: "Unix Timestamp Converter & Time Zone Converter",
        description: "Convert Unix timestamps in seconds or milliseconds to dates, and convert a local time between time zones with daylight-saving changes handled. Free.",
        keywords: ["unix timestamp converter", "epoch converter", "timestamp to date", "time zone converter", "convert time between time zones", "ist to est"],
        faqs: [
        { question: "Is my timestamp in seconds or milliseconds?", answer: "Current Unix timestamps have 10 digits in seconds (for example 1700000000) and 13 digits in milliseconds. Choose the matching unit." },
        { question: "What happens during daylight-saving changes?", answer: "Times skipped when clocks go forward are rejected, and for times that happen twice when clocks go back you choose the earlier or later one." },
        ],
    },
};
export const EXPANSION_TOOLS: readonly ToolDefinition[] = entries.map(e => ({
    id: e.id, slug: e.id, category: e.category, wave: e.id === "image-to-text" ? 3 : 2,
    name: e.name, shortDescription: e.description, title: SEO[e.id]?.title ?? `${e.name} — Free, No Upload`, metaDescription: SEO[e.id]?.description ?? e.description,
    outcomeStatement: e.description, status: e.blocked ? "draft" : "published", implementationStatus: e.blocked ? "blocked" : "ready",
    // Ready tools passed tests/e2e/expansion.spec.ts, which fails on any upload or external request.
    ...(e.blocked ? {} : { audit: { verifiedAt: "2026-12-01", method: "network-inspection" as const, by: "playwright-network-audit" } }), processing: e.id === "image-to-text" ? "local-model" : "local",
    accuracy: e.heuristic ? "heuristic" : "exact", accuracyNote: e.heuristic ? "Extraction or detection is incomplete; review the result against the source." : "Measurements and supported transformations are deterministic under the documented options.",
    ...(e.id === "image-to-text" ? { modelAsset: { id: "tesseract-eng-best-int-1.0.0", bytes: 2952873, license: "MIT (data package); Apache-2.0 (OCR engine)", licenseReviewedAt: "2026-11-27" } } : {}),
    relatedToolIds: e.related, supportedFormats: e.formats, limitations: e.limits,
    instructions: e.id === "image-to-text" ? ["Choose or paste a JPEG, PNG, or WebP image with printed English text.", "Allow the local engine download, then select Extract text.", "Review and edit recognition mistakes, then copy or download the text."] : e.id === "image-cropper" ? ["Choose an image and drag the crop selection or its handles.", "Set a preset or custom ratio, rotation, flips, adjustments, and optional output size.", "Select Crop and export, review the preview, then download your edited image."] : ["Choose a file or enter source data.", "Review the available settings and process on your device.", "Review the result and limitations, then copy or download."],
    faqs: [...(SEO[e.id]?.faqs ?? [{ question: "Does this tool upload my input?", answer: "Processing takes place in your browser. User content is not sent to a processing server." }]), { question: "What are the limits?", answer: e.limits.join(" ") }],
    themeVariant: e.category === "pdf-tools" ? "theme-mint" : e.category === "image-tools" ? "theme-coral" : e.category === "ai-prep-tools" ? "theme-sky" : "theme-volt",
    keywords: [...(SEO[e.id]?.keywords ?? [e.name.toLowerCase()]), ...e.formats.map(f => f.toLowerCase())],
}));
