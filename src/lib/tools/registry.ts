import { EXPANSION_TOOLS } from "./expansion-registry";
import { canOpenTool, isToolDiscoverable } from "./availability";
import type { CategoryMeta, ToolCategory, ToolDefinition } from "./types";

export const CATEGORIES: readonly CategoryMeta[] = [
  {
    slug: "ai-prep-tools",
    name: "AI Prep Tools",
    shortName: "AI Prep",
    tagline: "Prepare data for LLMs, strip sensitive values, and inspect model output.",
    description:
      "Tools built for the AI workflow: repair broken JSON from chatbots, mask sensitive details before pasting, estimate exact vs. approximated token budgets, inspect documents for hidden or invisible text, convert DOCX and PDF files to Markdown, and pull printed text out of images.",
    guidance:
      "Turn files into model-ready text with Document to Markdown or Image to Text / OCR, run Safe-to-Paste Redactor before sharing work documents with a chat model, check context limits in Token & Context Calculator, verify incoming files with Hidden Text Scanner, and fix malformed model responses in LLM JSON Repair.",
    themeVariant: "theme-sky",
    accentHex: "#2F6BFF",
    guideSlugs: [
      "verify-local-processing",
      "understanding-broken-llm-json",
      "what-a-redactor-can-and-cannot-find",
      "what-is-hidden-in-a-pdf",
      "how-token-counts-differ-across-models",
    ],
  },
  {
    slug: "image-tools",
    name: "Image Tools",
    shortName: "Images",
    tagline: "Compress, convert, resize, crop, and clean image metadata right in your browser.",
    description:
      "Fast local image workflows for JPEG, PNG, and WebP files with side-by-side comparison, batch ZIP export, transparent-to-JPEG background fill, and iterative KB target sizing.",
    guidance:
      "Use Image Compressor to shrink photos for the web, Image Converter to switch between JPEG/PNG/WebP, Image Resizer for pixel or percentage scaling, Image Crop, Rotate & Flip to frame and straighten shots, Image Metadata Inspector & Cleaner to check or remove EXIF before sharing, and Photo & Signature Resizer when a form requires both dimensions and a max file size.",
    themeVariant: "theme-coral",
    accentHex: "#FF4D2E",
    guideSlugs: ["verify-local-processing", "choosing-image-format-jpeg-png-webp"],
  },
  {
    slug: "pdf-tools",
    name: "PDF Tools",
    shortName: "PDF",
    tagline: "Combine, split, convert, and extract text from PDFs without uploading documents.",
    description:
      "Everyday PDF assembly and page extraction executed locally in your browser worker — no upload wait times, no account gates, and optional metadata stripping.",
    guidance:
      "Use Merge PDF to combine files in custom order, Split PDF to pull specific pages or ranges into PDFs or a ZIP archive, JPG to PDF to arrange scans onto A4, Letter, or fit-to-image pages, PDF to JPG / PNG to render pages as images, and PDF to Text to copy selectable text.",
    themeVariant: "theme-mint",
    accentHex: "#17A673",
    guideSlugs: ["verify-local-processing", "merging-and-splitting-pdfs-cleanly"],
  },
  {
    slug: "text-tools",
    name: "Text Tools",
    shortName: "Text",
    tagline: "Live word, character, reading time, and whitespace cleanup utilities.",
    description:
      "Clean, transparent text measurement with documented counting rules for contractions, hyphens, emoji, and CJK characters, plus instant links to LLM token estimation.",
    guidance:
      "Paste drafts into Word & Character Counter to check lengths against editorial or essay limits, tidy extra whitespace, and jump directly to Token & Context Calculator when preparing prompts.",
    themeVariant: "theme-accent",
    accentHex: "#5B2BFF",
    guideSlugs: ["verify-local-processing", "how-token-counts-differ-across-models"],
  },
  {
    slug: "developer-tools",
    name: "Developer Tools",
    shortName: "Developer",
    tagline: "Format JSON, compare text, convert CSV, and verify checksums locally.",
    description:
      "Zero-telemetry JSON parsing and formatting with line/column diagnostics and seamless handoff to LLM JSON Repair when model outputs break strict JSON syntax.",
    guidance:
      "Use JSON Formatter & Validator for standard payloads and schema checks. If your text contains markdown code fences, trailing commas, or truncated model output, switch to LLM JSON Repair. Compare versions with Text & JSON Diff Checker, move tabular data with CSV ↔ JSON Converter, and confirm downloads with File Hash & Checksum Checker.",
    themeVariant: "theme-volt",
    accentHex: "#D6F23A",
    guideSlugs: ["verify-local-processing", "understanding-broken-llm-json"],
  },
  {
    slug: "qr-tools",
    name: "QR Tools",
    shortName: "QR",
    tagline: "Generate static PNG and SVG QR codes for URLs, Wi-Fi, and contacts.",
    description:
      "Private, static QR code generation with foreground/background contrast warnings so printed codes actually scan reliably on phone cameras.",
    guidance:
      "Choose your payload format (URL, Wi-Fi, vCard, email, phone, or plain text), verify a high-contrast color pair, export SVG for print or PNG for screens, and always test-scan before printing.",
    themeVariant: "theme-accent",
    accentHex: "#5B2BFF",
    guideSlugs: ["verify-local-processing"],
  },
  {
    slug: "date-calculators",
    name: "Date Calculators",
    shortName: "Dates",
    tagline: "Calendar-accurate date math, Unix timestamps, and time zone conversion.",
    description:
      "Exact calendar arithmetic for age breakdown and day/month/year intervals, with explicit inclusive/exclusive conventions, plus Unix timestamp and IANA time zone conversion that flags daylight-saving gaps and repeats.",
    guidance:
      "Use Age Calculator for exact years, months, days, and total days at any reference date. Use Date Difference Calculator for project spans with an optional inclusive end-date toggle. Use Unix Timestamp & Time Zone Converter to read epoch values and move a local time between named zones, including daylight-saving changes.",
    themeVariant: "theme-volt",
    accentHex: "#D6F23A",
    guideSlugs: ["calendar-date-arithmetic-explained"],
  },
];

export const TOOLS_REGISTRY: readonly ToolDefinition[] = [
  ...EXPANSION_TOOLS,
  // === WAVE 0: IMAGE TOOLS (4) ===
  {
    id: "image-compressor",
    slug: "image-compressor",
    category: "image-tools",
    wave: 0,
    name: "Image Compressor",
    shortDescription: "Shrink JPEG, PNG, and WebP file sizes locally with side-by-side preview and batch ZIP.",
    title: "Compress Images Online — JPG, PNG & WebP, No Upload",
    metaDescription:
      "Free image compressor that shrinks JPG, PNG and WebP files in your browser. Compare before and after, batch up to 15 images, and download a ZIP.",
    outcomeStatement: "Reduce image file size in your browser without uploading files to a server.",
    status: "published",
    processing: "local",
    audit: {
      verifiedAt: "2026-11-11",
      method: "network-inspection",
      by: "playwright-network-audit",
    },
    accuracy: "exact",
    accuracyNote: "Output byte sizes, dimensions, and percentage reductions are measured directly on the generated Blob.",
    relatedToolIds: ["image-converter", "image-resizer", "photo-signature-resizer"],
    acceptedMimeTypes: ["image/jpeg", "image/png", "image/webp"],
    maxFileBytes: 25 * 1024 * 1024,
    maxFileLabel: "25 MB per file (up to 15 files per batch)",
    supportedFormats: ["JPEG", "PNG", "WebP"],
    limitations: [
      "Canvas-based PNG export is lossless and ignores lossy quality sliders; switch output to WebP or JPEG if you need aggressive byte reduction on photos.",
      "If a compressed output turns out larger than the input, the tool warns you so you can keep the original.",
      "Very large multi-megapixel batches can hit mobile browser memory caps; process in smaller batches on phones.",
    ],
    instructions: [
      "Drop or choose one or more JPEG, PNG, or WebP images.",
      "Adjust lossy quality (for JPEG/WebP), optional max width, and metadata removal.",
      "Compare before/after previews and byte savings, then download individually or as a ZIP.",
    ],
    faqs: [
      {
        question: "Why is there no quality slider effect on PNG files?",
        answer:
          "Browser PNG encoders write lossless PNG streams, so a quality slider has no effect on PNG output. We only activate the quality slider when exporting JPEG or WebP.",
      },
      {
        question: "Does removing metadata change how my photo looks?",
        answer:
          "Re-encoding through canvas strips EXIF GPS, camera serial numbers, and XMP tags while preserving pixel appearance and applying EXIF orientation first.",
      },
      {
        question: "How do I compress an image to a specific size, like 100 KB?",
        answer:
          "Image Compressor reduces size with a quality setting and an optional maximum width. If a form needs a file under a fixed limit such as 20 KB or 100 KB, use Photo & Signature Resizer, which takes a maximum file size and lowers quality until the file fits.",
      },
      {
        question: "Are my photos uploaded to a server?",
        answer:
          "No. Images are decoded and compressed in your browser, and the results are created on your device. You can check this with your browser's network panel while you compress.",
      },
    ],
    themeVariant: "theme-coral",
    featured: true,
    keywords: ["compress image", "image compressor", "compress jpg", "compress png", "reduce image size", "reduce photo size", "webp compressor", "compress image without upload"],
  },
  {
    id: "image-converter",
    slug: "image-converter",
    category: "image-tools",
    wave: 0,
    name: "Image Converter",
    shortDescription: "Convert between JPEG, PNG, and WebP with transparency fill and EXIF orientation handling.",
    title: "Image Converter — PNG to JPG, JPG to WebP, WebP to PNG",
    metaDescription:
      "Convert PNG to JPG, JPG to WebP, WebP to PNG and more in your browser. Fill transparent backgrounds, convert batches, and download a ZIP. Free, no upload.",
    outcomeStatement: "Convert images between JPEG, PNG, and WebP locally with full transparency control.",
    status: "published",
    processing: "local",
    audit: {
      verifiedAt: "2026-11-11",
      method: "network-inspection",
      by: "playwright-network-audit",
    },
    accuracy: "exact",
    accuracyNote: "Output MIME type, pixel dimensions, and file byte count are read directly from the encoded image.",
    relatedToolIds: ["image-compressor", "image-resizer", "jpg-to-pdf"],
    acceptedMimeTypes: ["image/jpeg", "image/png", "image/webp"],
    maxFileBytes: 25 * 1024 * 1024,
    maxFileLabel: "25 MB per file (up to 15 files per batch)",
    supportedFormats: ["JPEG", "PNG", "WebP"],
    limitations: [
      "JPEG does not support transparency; transparent pixels are filled with your chosen background color.",
      "Animated WebP files export as a single first frame when converted via browser canvas.",
    ],
    instructions: [
      "Select JPEG, PNG, or WebP images.",
      "Pick your target format, background fill color (when converting to JPEG), and quality (for lossy outputs).",
      "Convert and download individual images or a single ZIP archive.",
    ],
    faqs: [
      {
        question: "Is converting a JPEG to PNG lossless?",
        answer:
          "Converting JPEG to PNG stores the decoded pixels without further lossy artifacts, though it cannot restore detail already discarded by the original JPEG compression and usually increases file size.",
      },
      {
        question: "How do I convert PNG to JPG without a black background?",
        answer:
          "JPEG has no transparency, so transparent pixels need a fill colour. Choose the background colour before converting and transparent areas use that colour instead of black.",
      },
      {
        question: "Can I convert WebP to JPG or PNG?",
        answer:
          "Yes. Choose your WebP files and pick JPEG or PNG as the output. Animated WebP files are converted as a single still frame.",
      },
    ],
    themeVariant: "theme-coral",
    keywords: ["image converter", "png to jpg", "jpg to png", "jpg to webp", "webp to png", "webp to jpg", "convert image format"],
  },
  {
    id: "image-resizer",
    slug: "image-resizer",
    category: "image-tools",
    wave: 0,
    name: "Image Resizer",
    shortDescription: "Resize images by exact pixels or percentage with aspect-ratio lock and contain fit.",
    title: "Resize Image Online — Exact Pixels or Percentage, Free",
    metaDescription:
      "Resize JPG, PNG and WebP images to exact pixel dimensions or a percentage, with aspect-ratio lock. Free, runs in your browser, no upload or sign-up.",
    outcomeStatement: "Scale images to exact pixel dimensions or percentages without server uploads.",
    status: "published",
    processing: "local",
    audit: {
      verifiedAt: "2026-11-11",
      method: "network-inspection",
      by: "playwright-network-audit",
    },
    accuracy: "exact",
    accuracyNote: "Resulting pixel dimensions are rounded to whole integers and verified on the exported image.",
    relatedToolIds: ["photo-signature-resizer", "image-compressor", "image-converter"],
    acceptedMimeTypes: ["image/jpeg", "image/png", "image/webp"],
    maxFileBytes: 25 * 1024 * 1024,
    maxFileLabel: "25 MB per file (max output 8000 × 8000 px)",
    supportedFormats: ["JPEG", "PNG", "WebP"],
    limitations: [
      "Upscaling small images beyond their original dimensions reduces sharpness.",
      "Extreme dimensions above 8000 px are blocked to prevent mobile browser tab crashes.",
    ],
    instructions: [
      "Upload a JPEG, PNG, or WebP file.",
      "Resize by pixels (width/height with optional aspect lock or contain fit) or percentage.",
      "Preview the updated dimensions and download in your preferred format.",
    ],
    faqs: [
      {
        question: "What does 'contain fit' do when aspect lock is off?",
        answer:
          "Contain fit scales your image to stay completely inside the target box without stretching or distorting proportions, optionally centering it on your chosen background.",
      },
      {
        question: "Will resizing reduce image quality?",
        answer:
          "Making an image smaller keeps it sharp. Enlarging it beyond its original size cannot add detail, so upscaled images look softer.",
      },
      {
        question: "What is the largest size I can resize to?",
        answer:
          "Up to 8000 × 8000 pixels. Larger outputs are blocked because they can crash browser tabs, especially on phones.",
      },
    ],
    themeVariant: "theme-coral",
    keywords: ["resize image", "image resizer", "resize image online", "resize photo pixels", "change image dimensions", "resize image by percentage"],
  },
  {
    id: "photo-signature-resizer",
    slug: "photo-signature-resizer",
    category: "image-tools",
    wave: 0,
    name: "Photo & Signature Resizer",
    shortDescription: "Target both exact pixel dimensions and a maximum KB/MB limit for application uploads.",
    title: "Photo & Signature Resizer — Resize to 20 KB, 50 KB or Any Size",
    metaDescription:
      "Resize a photo or signature to exact pixel dimensions and a maximum file size in KB for exam and job application forms. Free, works on your phone, no upload.",
    outcomeStatement: "Meet custom pixel dimensions and file-size ceilings for form uploads locally.",
    status: "published",
    processing: "local",
    audit: {
      verifiedAt: "2026-11-11",
      method: "network-inspection",
      by: "playwright-network-audit",
    },
    accuracy: "exact",
    accuracyNote: "Displayed dimensions and byte size are measured directly on the final exported file.",
    relatedToolIds: ["image-resizer", "image-compressor", "jpg-to-pdf"],
    acceptedMimeTypes: ["image/jpeg", "image/png", "image/webp"],
    maxFileBytes: 20 * 1024 * 1024,
    maxFileLabel: "20 MB single image",
    supportedFormats: ["JPEG", "PNG", "WebP"],
    limitations: [
      "Extremely tiny byte targets (for example under 5 KB at large dimensions) may be impossible without changing format to JPEG or lowering dimensions; if the target cannot be reached cleanly, the tool explains why and shows the closest output.",
      "Exam presets are offered only on exam pages whose sizes were checked against the official notice; for any other form, enter the dimensions and KB limits printed on your notice.",
      "When a portal sets a minimum file size and a small image comes out under it, JPEG output is raised to the minimum with padding inside the file; the picture is unchanged.",
    ],
    instructions: [
      "Select your photo or scanned signature image.",
      "Enter the required width, height, output format (JPEG gives predictable KB control), and max target KB.",
      "Inspect the exact output KB and pixels before downloading.",
    ],
    faqs: [
      {
        question: "Are there presets for exams like IBPS, SSC or UGC-NET?",
        answer:
          "Yes, on separate exam pages for IBPS, SSC, and UGC-NET & CSIR-NET. Each lists the sizes from the official notice, links to it, and shows when it was last checked. Portals change their rules, so for any other form enter the sizes printed on your own notice.",
      },
      {
        question: "How do I resize a photo to 20 KB for an exam form?",
        answer:
          "Enter the width and height the form asks for in pixels, set the maximum file size to 20 KB, and export as JPEG. The tool lowers quality step by step until the file fits, and tells you if the target cannot be reached at that size.",
      },
      {
        question: "Can I use it on my phone?",
        answer:
          "Yes. It runs in your phone's browser, and the photo stays on your phone.",
      },
    ],
    themeVariant: "theme-coral",
    keywords: ["photo resizer", "signature resizer", "resize photo to 20kb", "resize signature to 10kb", "resize photo for exam form", "photo size reducer in kb", "passport photo resize"],
  },

  // === WAVE 0: PDF TOOLS (3) ===
  {
    id: "merge-pdf",
    slug: "merge-pdf",
    category: "pdf-tools",
    wave: 0,
    name: "Merge PDF",
    shortDescription: "Combine multiple PDFs in custom drag-or-keyboard order locally with optional metadata cleanup.",
    title: "Merge PDF Files Online — Free, No Upload, Any Order",
    metaDescription:
      "Combine multiple PDF files into one in the order you choose. A free PDF merger that runs in your browser, with no upload, no sign-up and no watermark.",
    outcomeStatement: "Merge multiple PDFs into one file locally without uploading private documents.",
    status: "published",
    processing: "local",
    audit: {
      verifiedAt: "2026-11-11",
      method: "network-inspection",
      by: "playwright-network-audit",
    },
    accuracy: "exact",
    accuracyNote: "Page counts and merged byte size are read directly from the generated PDF structure.",
    relatedToolIds: ["split-pdf", "jpg-to-pdf", "hidden-text-scanner"],
    acceptedMimeTypes: ["application/pdf"],
    maxFileBytes: 50 * 1024 * 1024,
    maxFileLabel: "50 MB per file / 100 MB combined",
    supportedFormats: ["PDF (unencrypted)"],
    limitations: [
      "Password-protected or DRM-encrypted PDFs cannot be merged and will report a clear error.",
      "Interactive form fields or digital signatures may be flattened or invalidated when copied across PDF documents.",
    ],
    instructions: [
      "Add two or more PDF files from your device.",
      "Reorder files using drag handles or keyboard up/down buttons, and optionally drop document info metadata.",
      "Click Merge PDF and download the combined document.",
    ],
    faqs: [
      {
        question: "Are my PDFs sent to any server during merging?",
        answer:
          "No. Pages are copied inside a local browser Web Worker using pdf-lib. You can verify zero network uploads using your browser DevTools Network tab.",
      },
      {
        question: "Can I merge password-protected PDFs?",
        answer:
          "No. Encrypted PDFs cannot be read without the password. Remove the protection in your PDF viewer first, then merge.",
      },
      {
        question: "How large can the PDFs be?",
        answer:
          "Up to 50 MB per file and 100 MB in total.",
      },
    ],
    themeVariant: "theme-mint",
    featured: true,
    keywords: ["merge pdf", "combine pdf files", "join pdf", "merge pdf online free", "pdf merger without upload"],
  },
  {
    id: "split-pdf",
    slug: "split-pdf",
    category: "pdf-tools",
    wave: 0,
    name: "Split PDF",
    shortDescription: "Preview every page, click the ones you want, and export only those pages in your chosen order.",
    title: "Split PDF — Extract, Reorder & Rotate Pages Free",
    metaDescription:
      "Pick the PDF pages you want, reorder or rotate them, and save them as a new PDF or a ZIP of separate files. Free, in your browser, with no upload.",
    outcomeStatement: "Pick the exact pages you need from a PDF — in the order you want — without uploading it.",
    status: "published",
    processing: "local",
    audit: {
      verifiedAt: "2026-11-11",
      method: "network-inspection",
      by: "playwright-network-audit",
    },
    accuracy: "exact",
    accuracyNote: "Selected pages are validated against the source document's exact page count and copied in your selection order. Thumbnails are a visual preview only.",
    relatedToolIds: ["merge-pdf", "jpg-to-pdf", "hidden-text-scanner"],
    acceptedMimeTypes: ["application/pdf"],
    maxFileBytes: 50 * 1024 * 1024,
    maxFileLabel: "50 MB single PDF",
    supportedFormats: ["PDF (unencrypted)"],
    limitations: [
      "Password-protected PDFs cannot be split without removing protection first in your PDF viewer.",
      "Page thumbnails are drawn in your browser and may take a moment on very large documents; selection works even if a preview cannot be drawn.",
      "Invalid or out-of-range page syntax in Quick select is blocked before processing.",
    ],
    instructions: [
      "Select an unencrypted PDF — every page appears as a thumbnail.",
      "Click the pages you want. The number in each page's top-right corner is its position in the output (use Shift+click for a run, or type a range like 1-3, 5).",
      "Click Split PDF, then download the combined PDF — or a ZIP if you chose one file per page.",
    ],
    faqs: [
      {
        question: "When does Split PDF create a ZIP vs. a single PDF?",
        answer:
          "By default your selected pages are combined into one PDF. Tick \"Save each selected page as its own PDF\" to receive a ZIP of single-page files instead.",
      },
      {
        question: "How is the page order decided?",
        answer:
          "Pages appear in the output in the order you click them — the number badge on each selected page shows its position. Deselecting a page renumbers the rest.",
      },
      {
        question: "Can I extract just one page from a PDF?",
        answer:
          "Yes. Select only that page and export it as a new PDF.",
      },
      {
        question: "Can I delete pages from a PDF?",
        answer:
          "Yes. Select every page except the ones you want to remove, then export. The original file is not changed.",
      },
    ],
    themeVariant: "theme-mint",
    keywords: ["split pdf", "extract pdf pages", "separate pdf pages", "remove pages from pdf", "reorder pdf pages", "rotate pdf pages"],
  },
  {
    id: "jpg-to-pdf",
    slug: "jpg-to-pdf",
    category: "pdf-tools",
    wave: 0,
    name: "JPG to PDF",
    shortDescription: "Turn one or more JPEG or PNG images into a clean A4, Letter, or fit-to-image PDF.",
    title: "JPG to PDF Converter — Combine Images into One PDF",
    metaDescription:
      "Turn JPG and PNG images into one PDF with A4, Letter or fit-to-image pages, margins and your own page order. Free, up to 30 images, no upload.",
    outcomeStatement: "Arrange JPEG and PNG scans into a downloadable PDF without uploading.",
    status: "published",
    processing: "local",
    audit: {
      verifiedAt: "2026-11-11",
      method: "network-inspection",
      by: "playwright-network-audit",
    },
    accuracy: "exact",
    accuracyNote: "Page dimensions, orientation, and embedded image count match your selected layout.",
    relatedToolIds: ["merge-pdf", "photo-signature-resizer", "image-compressor"],
    acceptedMimeTypes: ["image/jpeg", "image/png"],
    maxFileBytes: 25 * 1024 * 1024,
    maxFileLabel: "25 MB per image / up to 30 images",
    supportedFormats: ["JPEG", "PNG"],
    limitations: [
      "WebP inputs are automatically decoded to PNG/JPEG canvas frames before PDF embedding.",
      "Very tall stitched screenshots look best in 'Fit to image' page mode rather than fixed A4.",
    ],
    instructions: [
      "Add your JPEG or PNG images and arrange them in page order.",
      "Select page size (A4, US Letter, or Fit to image), orientation, and margin padding.",
      "Generate and download your PDF.",
    ],
    faqs: [
      {
        question: "Does it fix rotated smartphone photos?",
        answer:
          "Yes — browser bitmap decoding applies EXIF orientation automatically before embedding images onto PDF pages.",
      },
      {
        question: "How many images can I put in one PDF?",
        answer:
          "Up to 30 images, each up to 25 MB.",
      },
      {
        question: "Can I change the page order?",
        answer:
          "Yes. Reorder the images before creating the PDF. Each image becomes one page.",
      },
    ],
    themeVariant: "theme-mint",
    keywords: ["jpg to pdf", "png to pdf", "image to pdf", "convert photos to pdf", "combine images into pdf", "jpg to pdf converter"],
  },

  // === WAVE 0: TEXT, DEVELOPER, QR & DATE TOOLS (5) ===
  {
    id: "word-counter",
    slug: "word-counter",
    category: "text-tools",
    wave: 0,
    name: "Word & Character Counter",
    shortDescription: "Live word, character, sentence, paragraph, and reading-time stats with transparent counting rules.",
    title: "Word Counter — Words, Characters & Reading Time",
    metaDescription:
      "Count words, characters with and without spaces, sentences, paragraphs and reading time as you type. Also changes case and removes extra spaces. Free.",
    outcomeStatement: "Measure words, characters, and reading time instantly with documented counting rules.",
    status: "published",
    processing: "local",
    audit: {
      verifiedAt: "2026-11-11",
      method: "network-inspection",
      by: "playwright-network-audit",
    },
    accuracy: "exact",
    accuracyNote: "Character, word, and line counts are exact under our documented Unicode rule set; reading/speaking times are estimated from standard WPM rates.",
    relatedToolIds: ["token-counter", "pii-redactor", "hidden-text-scanner"],
    supportedFormats: ["Plain text", ".txt", ".md"],
    limitations: [
      "Word boundaries follow Unicode segmentation; hyphenated words count as one token and CJK ideographs count per word/segment rule explained below.",
      "Reading (~225 WPM) and speaking (~130 WPM) times are helpful averages, not exact timers.",
    ],
    instructions: [
      "Paste or type text into the workspace.",
      "Review live counts, optionally collapse extra spaces, and copy or download as .txt.",
      "Click 'Estimate LLM tokens' if you are preparing text for ChatGPT, Claude, or Gemini.",
    ],
    faqs: [
      {
        question: "Why do word counters sometimes disagree by 1–2 words?",
        answer:
          "Tools differ on hyphenated terms (well-known), contractions (don't), emoji, and numbers. Open the 'How we count' breakdown on this page to see our exact rules.",
      },
      {
        question: "How long does it take to read 1,000 words?",
        answer:
          "About 4½ minutes at the 225 words-per-minute reading speed this tool uses, or nearly 8 minutes when spoken aloud at 130 words per minute.",
      },
      {
        question: "Does it count characters with and without spaces?",
        answer:
          "Yes. Both counts are shown, along with words, sentences, paragraphs, and reading and speaking time.",
      },
    ],
    themeVariant: "theme-accent",
    keywords: ["word counter", "character counter", "count words", "character count with spaces", "reading time calculator", "sentence counter"],
  },
  {
    id: "json-formatter",
    slug: "json-formatter",
    category: "developer-tools",
    wave: 0,
    name: "JSON Formatter & Validator",
    shortDescription: "Parse, pretty-print, minify, and pinpoint JSON syntax errors without transmitting payloads.",
    title: "JSON Formatter & Validator — Beautify or Minify JSON",
    metaDescription:
      "Format, validate and minify JSON in your browser with exact line and column error messages. Free, and pasted JSON is never sent to a server.",
    outcomeStatement: "Validate, beautify, or minify JSON payloads locally with clear line and column errors.",
    status: "published",
    processing: "local",
    audit: {
      verifiedAt: "2026-11-11",
      method: "network-inspection",
      by: "playwright-network-audit",
    },
    accuracy: "exact",
    accuracyNote: "Uses strict ECMAScript JSON.parse validation with derived line and column mapping.",
    relatedToolIds: ["llm-json-repair", "token-counter", "pii-redactor"],
    supportedFormats: ["Strict RFC 8259 JSON", ".json", ".txt"],
    limitations: [
      "Strict JSON disallows trailing commas, single quotes, and comments — if your JSON came from an LLM or JS object, use LLM JSON Repair instead.",
    ],
    instructions: [
      "Paste JSON or load the sample payload.",
      "Choose indentation (2 spaces, 4 spaces, or tabs), Format, or Minify.",
      "If parsing fails on model output, use the suggested link to LLM JSON Repair.",
    ],
    faqs: [
      {
        question: "Is pasted API or config JSON stored anywhere?",
        answer:
          "Never. JSON is parsed purely in memory and never written to localStorage, cookies, or analytics.",
      },
      {
        question: "Why does my JSON fail to validate?",
        answer:
          "Strict JSON does not allow trailing commas, single quotes, comments or unquoted keys. The error message shows the exact line and column. If the JSON came from an AI model, try LLM JSON Repair.",
      },
      {
        question: "Can I minify JSON?",
        answer:
          "Yes. Minify removes all unnecessary spaces and line breaks, which is useful before sending JSON in an API request.",
      },
    ],
    themeVariant: "theme-volt",
    keywords: ["json formatter", "json validator", "json beautifier", "minify json", "pretty print json", "validate json online"],
  },
  {
    id: "qr-code-generator",
    slug: "qr-code-generator",
    category: "qr-tools",
    wave: 0,
    name: "QR Code Generator",
    shortDescription: "Create static PNG & SVG QR codes for URLs, Wi-Fi, email, phone, and vCard with contrast checks.",
    title: "Free QR Code Generator — URL, Wi-Fi, vCard, PNG & SVG",
    metaDescription:
      "Create static QR codes for links, Wi-Fi, contacts, email and phone numbers, and download PNG or SVG. No sign-up and no tracking redirects.",
    outcomeStatement: "Build permanent static PNG and SVG QR codes locally with contrast validation.",
    status: "published",
    processing: "local",
    audit: {
      verifiedAt: "2026-11-11",
      method: "network-inspection",
      by: "playwright-network-audit",
    },
    accuracy: "exact",
    accuracyNote: "Encodes your exact payload into ISO/IEC 18004 QR matrices locally; contrast ratios are computed via WCAG relative luminance.",
    relatedToolIds: ["image-converter", "image-resizer"],
    supportedFormats: ["PNG", "SVG (vector)"],
    limitations: [
      "Static QR codes encode data directly in the pattern and cannot be edited after printing — always test-scan before bulk printing.",
      "Low contrast (light foreground on light background) will trigger a contrast warning because phone cameras may fail to read it.",
    ],
    instructions: [
      "Select a QR type (URL, Text, Wi-Fi, Email, Phone, or vCard) and fill in the fields.",
      "Pick foreground/background colors with sufficient contrast and error correction level.",
      "Test-scan the preview with your phone camera, then download SVG or PNG.",
    ],
    faqs: [
      {
        question: "What is the difference between static and dynamic QR codes?",
        answer:
          "Dynamic QR codes route through a third-party short-link server that can break or charge subscriptions later. Static QR codes put your URL or Wi-Fi credentials directly in the image forever.",
      },
      {
        question: "Do these QR codes expire?",
        answer:
          "No. Static QR codes store the content in the pattern itself, with no redirect service in between, so they keep working as long as the content they point to exists.",
      },
      {
        question: "How do I make a Wi-Fi QR code?",
        answer:
          "Choose Wi-Fi, enter the network name, password and security type, then download the code. Phones that scan it can join the network without typing the password.",
      },
    ],
    themeVariant: "theme-accent",
    keywords: ["qr code generator", "free qr code generator", "wifi qr code", "vcard qr code", "svg qr code", "static qr code", "qr code without expiry"],
  },
  {
    id: "age-calculator",
    slug: "age-calculator",
    category: "date-calculators",
    wave: 0,
    name: "Age Calculator",
    shortDescription: "Exact calendar-date age in years, months, days, and total days with explicit Feb-29 rules.",
    title: "Age Calculator — Exact Age in Years, Months & Days",
    metaDescription:
      "Calculate exact age in years, months and days, plus total days, on any date. Handles leap years and 29 February birthdays correctly. Free.",
    outcomeStatement: "Calculate exact calendar age and next birthday countdown using true date arithmetic.",
    status: "published",
    processing: "local",
    audit: {
      verifiedAt: "2026-11-11",
      method: "network-inspection",
      by: "playwright-network-audit",
    },
    accuracy: "exact",
    accuracyNote: "Uses timezone-free Gregorian calendar-date math rather than dividing elapsed milliseconds by 24 hours.",
    relatedToolIds: ["date-difference-calculator"],
    supportedFormats: ["ISO Calendar Dates (YYYY-MM-DD)"],
    limitations: [
      "Birth dates after the chosen 'calculate as of' reference date are rejected.",
      "For Feb 29 birthdays in non-leap years, you can inspect both Feb 28 and Mar 1 milestone conventions.",
    ],
    instructions: [
      "Enter your date of birth.",
      "Leave 'Calculate as of' at today's date or choose a custom past/future reference date.",
      "Read the years/months/days breakdown, total days lived, and next birthday countdown.",
    ],
    faqs: [
      {
        question: "Why not calculate age by dividing milliseconds by 365.25 days?",
        answer:
          "Millisecond division drifts across leap years, unequal month lengths (28–31 days), and Daylight Saving Time shifts. Calendar-date arithmetic preserves exact day-of-month milestones.",
      },
      {
        question: "Can I calculate age on a specific date?",
        answer:
          "Yes. Set the 'calculate as of' date, for example an exam or job application cut-off date.",
      },
      {
        question: "How is age calculated for someone born on 29 February?",
        answer:
          "In non-leap years the tool shows both conventions, with the birthday on 28 February or on 1 March, so you can use the one your organisation requires.",
      },
    ],
    themeVariant: "theme-volt",
    keywords: ["age calculator", "calculate age", "exact age calculator", "age in years months days", "age on a specific date", "birthday calculator"],
  },
  {
    id: "date-difference-calculator",
    slug: "date-difference-calculator",
    category: "date-calculators",
    wave: 0,
    name: "Date Difference Calculator",
    shortDescription: "Calculate exact days, weeks, and years/months/days between two dates with inclusive toggle.",
    title: "Days Between Dates Calculator — Date Difference",
    metaDescription:
      "Count the days, weeks, months and years between two dates, with an option to include the end date. Free, accurate calendar maths in your browser.",
    outcomeStatement: "Compute exact calendar spans between any two dates with clear inclusive rules.",
    status: "published",
    processing: "local",
    audit: {
      verifiedAt: "2026-11-11",
      method: "network-inspection",
      by: "playwright-network-audit",
    },
    accuracy: "exact",
    accuracyNote: "Date-only UTC midnight arithmetic avoids Daylight Saving Time off-by-one errors.",
    relatedToolIds: ["age-calculator"],
    supportedFormats: ["ISO Calendar Dates (YYYY-MM-DD)"],
    limitations: [
      "Does not account for public holidays when reporting weekday/business-day counts.",
    ],
    instructions: [
      "Pick a start date and an end date.",
      "Keep 'Exclusive (elapsed nights/days)' or check 'Inclusive (count both start and end days)'.",
      "If the end date precedes the start date, the direction is clearly labelled.",
    ],
    faqs: [
      {
        question: "What does Inclusive vs. Exclusive mean?",
        answer:
          "From Jan 1 to Jan 1 is 0 elapsed days (exclusive) or 1 calendar day counted (inclusive). Making this explicit prevents confusion on rental, visa, and project counts.",
      },
      {
        question: "How do I count the days between two dates?",
        answer:
          "Enter both dates. The result shows total days, weeks, and years, months and days. Turn on the inclusive option if both the first and the last day should count.",
      },
      {
        question: "Does it skip public holidays?",
        answer:
          "No. Public holidays differ by country and region, so they are not removed from the counts.",
      },
    ],
    themeVariant: "theme-volt",
    keywords: ["days between dates", "date difference calculator", "date calculator", "how many days between", "duration calculator", "count days"],
  },

  // === WAVE 1: AI PREP CATEGORY (4) ===
  {
    id: "llm-json-repair",
    slug: "llm-json-repair",
    category: "ai-prep-tools",
    wave: 1,
    name: "LLM JSON Repair & Schema Check",
    shortDescription: "Repair malformed model JSON, inspect every change with per-rule undo, and validate schemas.",
    title: "Fix Broken JSON from ChatGPT, Claude & Gemini — JSON Repair",
    metaDescription:
      "Repair invalid JSON from AI models: strip code fences, fix trailing commas and close truncated brackets, with every change logged. Validates JSON Schema.",
    outcomeStatement: "Repair malformed LLM JSON output, review every edit, and validate against a schema.",
    status: "published",
    processing: "local",
    audit: {
      verifiedAt: "2026-11-11",
      method: "network-inspection",
      by: "playwright-network-audit",
    },
    accuracy: "exact",
    accuracyNote:
      "Syntax repair rules and supported draft 2020-12 schema checks are deterministic (Exact); truncation detection is Heuristic.",
    relatedToolIds: ["json-formatter", "token-counter", "pii-redactor"],
    supportedFormats: ["Pasted text", ".json", ".txt"],
    limitations: [
      "When an LLM response was cut off mid-generation, repair only closes open strings/brackets — it never fabricates missing fields.",
      "Schema check supports core JSON Schema draft 2020-12 keywords (type, properties, required, enum, items, minimum/maximum, pattern, oneOf/anyOf, additionalProperties); unsupported keywords are listed explicitly.",
    ],
    instructions: [
      "Paste raw broken output from an LLM (including markdown fences or surrounding explanation).",
      "Review the 'What changed' list and toggle/undo individual repairs if needed.",
      "Optionally paste a JSON Schema to list path-level errors or copy a targeted fix prompt.",
    ],
    faqs: [
      {
        question: "Will this silently invent values to make a broken schema pass?",
        answer:
          "No. We strictly separate syntax repair from schema compliance. Missing required properties or wrong types are reported with JSON paths and a ready-to-paste fix prompt so you stay in control.",
      },
      {
        question: "Why does ChatGPT return invalid JSON?",
        answer:
          "Models often wrap JSON in markdown code fences, add trailing commas or comments, or stop mid-response when they reach a length limit. This tool fixes those problems and lists every change it made.",
      },
    ],
    themeVariant: "theme-sky",
    featured: true,
    keywords: ["fix broken json", "json repair", "fix json from chatgpt", "repair invalid json", "llm json fixer", "json schema validator"],
  },
  {
    id: "pii-redactor",
    slug: "pii-redactor",
    category: "ai-prep-tools",
    wave: 1,
    name: "Safe-to-Paste Redactor",
    shortDescription: "Mask emails, phones, cards, IBANs, IPs, and API keys locally — then restore originals in AI replies.",
    title: "Redact Personal Data Before ChatGPT — PII & API Key Masker",
    metaDescription:
      "Mask emails, phone numbers, card numbers, IBANs, IP addresses and API keys before pasting text into AI chats, then restore them. Runs in your browser.",
    outcomeStatement: "Mask common sensitive patterns before pasting into chatbots and restore them in replies.",
    status: "published",
    processing: "local",
    audit: {
      verifiedAt: "2026-11-11",
      method: "network-inspection",
      by: "playwright-network-audit",
    },
    accuracy: "exact",
    accuracyNote:
      "Pattern and checksum detectors (Luhn card, IBAN, IP, JWT/API prefixes) are Exact for their patterns; human names and street addresses are NOT detected in Wave 1.",
    relatedToolIds: ["hidden-text-scanner", "token-counter", "word-counter"],
    supportedFormats: ["Pasted text", ".txt", ".md", ".csv", ".log"],
    limitations: [
      "This tool finds common patterns. It can miss things. Review the result before sharing.",
      "Personal names, company names, and free-form street addresses are not detected automatically — use manual selection to mask those.",
      "The restore mapping exists purely in browser memory and is erased immediately on reset, navigation, or tab close.",
    ],
    instructions: [
      "Paste text or drop a .txt/.md/.csv/.log file.",
      "Accept, reject, or manually mask additional spans in the Findings review panel.",
      "Copy the masked text for your AI chat, then paste the AI's reply into Step 2 to swap placeholders back.",
    ],
    faqs: [
      {
        question: "Where is the placeholder-to-original mapping stored?",
        answer:
          "Only inside a single in-memory JavaScript map in your open browser tab. Nothing is written to localStorage, cookies, URLs, or network requests, and closing or resetting clears it.",
      },
      {
        question: "Should I remove personal data before using ChatGPT?",
        answer:
          "It is a good habit. Replace emails, phone numbers, card numbers and keys with placeholders here, paste the masked text into the chat, then restore the originals in the reply. The tool finds common patterns but not names or addresses, so review the result first.",
      },
    ],
    themeVariant: "theme-sky",
    featured: true,
    keywords: ["redact pii before chatgpt", "remove personal information from text", "mask api keys", "pii redaction tool", "hide personal data from ai", "data masking tool"],
  },
  {
    id: "token-counter",
    slug: "token-counter",
    category: "ai-prep-tools",
    wave: 1,
    name: "Token & Context Calculator",
    shortDescription: "Honest Exact vs. Estimated token counts, context-fit meter, dated API pricing, and chunk splitter.",
    title: "Token Counter for GPT, Claude & Gemini — Context & Cost",
    metaDescription:
      "Count GPT tokens exactly and estimate Claude and Gemini tokens, check context-window fit, estimate API cost and split long text into chunks. Free.",
    outcomeStatement: "Check context fit, split prompts into chunks, and see which token counts are exact vs. estimated.",
    status: "published",
    processing: "local",
    audit: {
      verifiedAt: "2026-11-11",
      method: "network-inspection",
      by: "playwright-network-audit",
    },
    accuracy: "estimated",
    accuracyNote:
      "OpenAI models using local o200k_base / cl100k_base BPE run Exact in-browser; Claude and Gemini rows show Estimated ranges with documented error bands.",
    dataAsset: {
      name: "llm-models-and-pricing",
      reviewedAt: "2026-11-11",
      maxAgeDays: 30,
      sourceUrl: "https://openai.com/api/pricing/",
    },
    relatedToolIds: ["word-counter", "pii-redactor", "llm-json-repair"],
    supportedFormats: ["Pasted text", ".txt", ".md", ".json", ".csv"],
    limitations: [
      "Anthropic Claude and Google Gemini tokenizers are not bundled as open BPE tables; counts for those models are honest estimates rather than API queries.",
      "Code, JSON, and non-Latin scripts vary much more across tokenizers than plain English prose.",
    ],
    instructions: [
      "Paste text or drop a text/JSON/Markdown file and choose a target model.",
      "Reserve your expected output tokens to see whether the input fits comfortably, runs tight, or overflows.",
      "Use the Chunk Splitter to break long inputs along paragraph and heading boundaries.",
    ],
    faqs: [
      {
        question: "Why doesn't this tool call vendor APIs for Claude or Gemini counts?",
        answer:
          "Sending your text to a remote API just to count tokens breaks our zero-upload guarantee. Instead we run open tokenizers locally for Exact OpenAI counts and label proprietary counts clearly as Estimated.",
      },
      {
        question: "How many tokens is 1,000 words?",
        answer:
          "For English prose, roughly 1,300 tokens with GPT tokenizers. Code, JSON and other languages usually need more. Paste your text for an exact GPT count.",
      },
    ],
    themeVariant: "theme-sky",
    keywords: ["token counter", "gpt token counter", "claude token counter", "llm context window calculator", "api cost calculator", "text chunk splitter"],
  },
  {
    id: "hidden-text-scanner",
    slug: "hidden-text-scanner",
    category: "ai-prep-tools",
    wave: 1,
    name: "Hidden Text & Invisible Character Scanner",
    shortDescription: "Inspect text, HTML, DOCX, and PDFs for zero-width chars, Unicode tags, white/tiny text, and hidden layers.",
    title: "Hidden Text Scanner — Invisible Characters & Hidden PDF Text",
    metaDescription:
      "Find zero-width characters, Unicode tags, bidirectional controls and tiny or white text hidden in pasted text, HTML, DOCX and PDF files. Free, in your browser.",
    outcomeStatement: "Locate invisible Unicode characters and hidden document markup locally before feeding files to AI.",
    status: "published",
    processing: "local",
    audit: {
      verifiedAt: "2026-11-11",
      method: "network-inspection",
      by: "playwright-network-audit",
    },
    accuracy: "exact",
    accuracyNote:
      "Unicode and DOM/DOCX/PDF rule detections are Exact for the inspected patterns; overall evasion coverage is incomplete and optional instruction heuristics are Heuristic.",
    relatedToolIds: ["pii-redactor", "merge-pdf", "word-counter"],
    acceptedMimeTypes: [
      "text/plain",
      "text/markdown",
      "text/html",
      "application/pdf",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    ],
    maxFileBytes: 25 * 1024 * 1024,
    maxFileLabel: "25 MB (.txt, .md, .html, .docx, text-layer .pdf)",
    supportedFormats: ["Text", "HTML", "DOCX", "Text-layer PDF"],
    limitations: [
      "Some evasion techniques cannot be detected by static inspection; a 'No known patterns found' result is never a guarantee that a document is harmless.",
      "Uploaded HTML and embedded PDF scripts are inspected as raw structure and are never executed or rendered as active DOM.",
      "Scanned image-only PDFs have no text layer to inspect.",
    ],
    instructions: [
      "Paste text or drop a .txt, .md, .html, .docx, or text-layer .pdf file.",
      "Inspect every located finding with page/offset context and why it triggered.",
      "Export a cleaned plain-text copy stripped of invisible Unicode controls.",
    ],
    faqs: [
      {
        question: "Why doesn't the scanner display a green 'Safe' badge when 0 findings appear?",
        answer:
          "Because determined prompt-injection concealment (such as text drawn inside rasterized images) can bypass structural scanners. We report 'No known patterns found' so you always treat untrusted documents carefully.",
      },
      {
        question: "Can a document contain hidden instructions for AI?",
        answer:
          "Yes. Text can be hidden with tiny or white fonts, zero-width characters or Unicode tag characters, so people do not see it but an AI model reading the file does. This scanner looks for those patterns. A clean result is not a guarantee.",
      },
    ],
    themeVariant: "theme-sky",
    featured: true,
    keywords: ["check pdf for hidden text", "zero width character remover", "invisible unicode scanner", "hidden prompt injection checker", "find invisible characters", "zero width space detector"],
  },
];

export function getToolBySlug(slug: string): ToolDefinition | undefined {
  return TOOLS_REGISTRY.find((tool) => tool.slug === slug && canOpenTool(tool));
}

export function getToolById(id: string): ToolDefinition | undefined {
  return TOOLS_REGISTRY.find((tool) => tool.id === id && isToolDiscoverable(tool));
}

export function getCategoryBySlug(slug: string): CategoryMeta | undefined {
  return CATEGORIES.find((cat) => cat.slug === slug);
}

export function getToolsByCategory(category: ToolCategory): ToolDefinition[] {
  return TOOLS_REGISTRY.filter((t) => t.category === category && isToolDiscoverable(t));
}

export function getRelatedTools(tool: ToolDefinition): ToolDefinition[] {
  return tool.relatedToolIds
    .map((id) => getToolById(id))
    .filter((t): t is ToolDefinition => Boolean(t));
}


export const PUBLISHED_TOOL_COUNT = TOOLS_REGISTRY.filter(tool => tool.status === "published").length;
export const AVAILABLE_TOOL_COUNT = TOOLS_REGISTRY.filter(tool => isToolDiscoverable(tool)).length;
