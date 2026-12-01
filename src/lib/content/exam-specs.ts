/**
 * Exam photo and signature upload rules.
 *
 * Every value here was read from the official notice or bulletin linked in `sources`, on `reviewedAt`.
 * Third-party resizer sites often copy outdated figures (for example SSC photo sizes, although SSC now
 * captures the photo live), so do not add an exam or change a value without reading the official document.
 * `npm run validate:registry` fails once `reviewedAt` is older than `maxAgeDays`.
 */

export interface ExamDocumentPreset {
  id: string;
  label: string;
  /** Pixel size the resizer is pre-filled with. */
  width: number;
  height: number;
  minKb: number;
  maxKb: number;
  /** Shown when the official notice gives no pixel size, or gives centimetres instead. */
  pixelNote?: string;
  rules: readonly string[];
}

export interface ExamSpec {
  slug: string;
  name: string;
  /** Exams and cycles the official sources cover. */
  covers: string;
  title: string;
  metaDescription: string;
  h1: string;
  intro: string;
  reviewedAt: string;
  maxAgeDays: number;
  sources: readonly { label: string; url: string }[];
  livePhoto?: string;
  presets: readonly ExamDocumentPreset[];
  otherDocuments?: readonly string[];
  faqs: readonly { question: string; answer: string }[];
  keywords: readonly string[];
}

const REVIEWED = "2026-12-01";

export const EXAM_SPECS: readonly ExamSpec[] = [
  {
    slug: "ibps",
    name: "IBPS",
    covers: "IBPS CRP PO/MT-XV and CRP SPL-XV (2025)",
    title: "IBPS Photo & Signature Size — 200×230 px, 20–50 KB Resizer",
    metaDescription:
      "Resize your IBPS photo (200×230 px, 20–50 KB), signature (140×60 px, 10–20 KB), thumb impression and declaration to the official limits. Free, no upload.",
    h1: "IBPS photo, signature, thumb & declaration size",
    intro:
      "IBPS asks for four scanned images: a photograph, a signature, a left thumb impression and a handwritten declaration. Pick one below and the resizer fills in the official pixel size and file-size range.",
    reviewedAt: REVIEWED,
    maxAgeDays: 180,
    sources: [
      { label: "IBPS CRP PO/MT-XV — Guidelines for scanning and upload of documents (June 2025)", url: "https://ibpsreg.ibps.in/crppoxvjun25/uploads/loadpdf.php?file=k7m5p+fQ15erzNvj0OHb1N7UnJp9sc%2FKYaao1bWrpok%3D&t=1LHArOLA2di0yczXwNDa083LmNWypw%3D%3D" },
      { label: "IBPS CRP SPL-XV — Guidelines for scanning and upload of documents (June 2025)", url: "https://ibpsreg.ibps.in/crpspxvjun25/uploads/loadpdf.php?file=k7m5p+fQ15erzNvm0eHb1N7UnJp9sc%2FKYaao1bWrpok%3D&t=1LHArOLA2di0yczXwNDa083LmNWypw%3D%3D" },
    ],
    livePhoto:
      "In addition to the uploaded photograph, IBPS asks you to capture a live photo with your webcam or phone while filling in the form. That photo is taken inside the application, so it does not need resizing.",
    presets: [
      {
        id: "photo", label: "Photograph", width: 200, height: 230, minKb: 20, maxKb: 50,
        rules: [
          "Recent passport-style colour photo.",
          "Light-coloured, preferably white, background.",
          "Look straight at the camera with a relaxed face; no caps, hats or dark glasses. Religious headwear is allowed if it does not cover the face.",
        ],
      },
      {
        id: "signature", label: "Signature", width: 140, height: 60, minKb: 10, maxKb: 20,
        rules: [
          "Sign on white paper with a black ink pen.",
          "Signatures in CAPITAL LETTERS are not accepted.",
          "Your signature at the exam must match the uploaded one.",
        ],
      },
      {
        id: "thumb", label: "Left thumb impression", width: 240, height: 240, minKb: 20, maxKb: 50,
        rules: [
          "Left thumb impression on white paper with black or blue ink.",
          "240 × 240 px is 3 × 3 cm at 200 DPI.",
          "If you do not have a left thumb, the notice explains which finger to use instead.",
        ],
      },
      {
        id: "declaration", label: "Handwritten declaration", width: 800, height: 400, minKb: 50, maxKb: 100,
        rules: [
          "Write the declaration in English, in your own handwriting, on white paper with black ink.",
          "Not in capital letters. A declaration written by someone else or in another language makes the application invalid.",
          "800 × 400 px is 10 × 5 cm at 200 DPI.",
        ],
      },
    ],
    otherDocuments: [
      "10th standard (SSC/SSLC) certificate, and any certificate the notice asks for: PDF, A4 page size, up to 500 KB. Use JPG to PDF to turn photos of a certificate into a PDF.",
    ],
    faqs: [
      { question: "What is the IBPS photo size?", answer: "200 × 230 pixels (preferred), JPG/JPEG, between 20 KB and 50 KB, according to the IBPS 2025 scanning guidelines." },
      { question: "What is the IBPS signature size?", answer: "140 × 60 pixels (preferred), JPG/JPEG, between 10 KB and 20 KB, signed in black ink on white paper and not in capital letters." },
      { question: "What is the size for the left thumb impression and handwritten declaration?", answer: "Left thumb impression: 240 × 240 pixels, 20–50 KB. Handwritten declaration: 800 × 400 pixels, 50–100 KB. Both as JPG/JPEG scanned at 200 DPI." },
      { question: "My file is under 20 KB. Will IBPS accept it?", answer: "No. IBPS sets a minimum as well as a maximum. This resizer checks both limits and, if a small image comes out under the minimum, raises the JPEG quality or adds padding inside the file so it reaches the minimum without changing the picture." },
      { question: "Do I still need a live photo?", answer: "Yes. IBPS also asks for a live photo captured with your webcam or phone during the application. The uploaded photograph is required as well." },
    ],
    keywords: ["ibps photo size", "ibps signature size", "ibps photo resize", "ibps po photo size", "ibps thumb impression size", "ibps handwritten declaration size", "ibps photo 20 to 50 kb"],
  },
  {
    slug: "ssc",
    name: "SSC",
    covers: "SSC GD Constable Examination 2026 notice (1 December 2025)",
    title: "SSC Photo & Signature Size — Signature 10–20 KB Resizer",
    metaDescription:
      "SSC now captures your photo live in the application, so you only upload a signature: JPEG, 10–20 KB, about 6 × 2 cm. Resize your signature free, with no upload.",
    h1: "SSC photo & signature size",
    intro:
      "Recent SSC notices no longer ask you to upload a photograph: the application takes your photo live through the camera. You still upload a scanned signature, which must be a JPEG between 10 KB and 20 KB.",
    reviewedAt: REVIEWED,
    maxAgeDays: 180,
    sources: [
      { label: "SSC notice: Constable (GD) in CAPFs, SSF and Rifleman (GD) in Assam Rifles Examination, 2026 (published 1 December 2025), paragraphs 8.4–8.7", url: "https://ssc.gov.in/api/attachment/uploads/masterData/NoticeBoards/notice_01122025.pdf" },
    ],
    livePhoto:
      "You do not upload a photograph. The online application captures a real-time photo through your camera. Face the camera at eye level, without a cap or spectacles. SSC rejects applications where a photo of an existing photograph is captured.",
    presets: [
      {
        id: "signature", label: "Signature", width: 472, height: 157, minKb: 10, maxKb: 20,
        pixelNote: "SSC gives the size as about 6.0 cm × 2.0 cm, not in pixels. 472 × 157 px is 6 × 2 cm at 200 DPI; change it if your notice gives pixels.",
        rules: [
          "JPEG format, between 10 KB and 20 KB.",
          "About 6.0 cm wide × 2.0 cm high.",
          "Blurred or miniature signatures are rejected.",
        ],
      },
    ],
    faqs: [
      { question: "Do I need to upload a photo for SSC?", answer: "Not for applications under the SSC GD Constable 2026 notice and other recent SSC notices that use live capture. The application takes your photo through the camera. Check your own exam's notice, because each notice sets its own rules." },
      { question: "What is the SSC signature size?", answer: "JPEG, between 10 KB and 20 KB, about 6.0 cm wide by 2.0 cm high, according to the SSC notice published on 1 December 2025." },
      { question: "Why do other websites list an SSC photo size of 20–50 KB?", answer: "Older SSC notices asked for an uploaded photo of 20–50 KB. Recent notices capture the photo live instead, so those figures are out of date for them." },
      { question: "Can I take the live photo of a printed photograph?", answer: "No. SSC says applications where a photo of an existing photograph is captured will be rejected. Sit in front of the camera yourself." },
    ],
    keywords: ["ssc photo size", "ssc signature size", "ssc signature resize", "ssc gd signature size", "ssc live photo", "ssc signature 10 to 20 kb"],
  },
  {
    slug: "ugc-net-csir-net",
    name: "UGC-NET & CSIR-NET",
    covers: "NTA UGC-NET and Joint CSIR-UGC NET information bulletins (June 2025)",
    title: "UGC-NET & CSIR-NET Photo & Signature Size — 10–200 KB Resizer",
    metaDescription:
      "Resize your UGC-NET or CSIR-NET photo (JPG, 10–200 KB) and signature (JPG, 4–30 KB) to the NTA limits, with ears visible and a white background. Free, no upload.",
    h1: "UGC-NET & CSIR-NET photo & signature size",
    intro:
      "The National Testing Agency (NTA) asks for a scanned photograph and a scanned signature for both UGC-NET and CSIR-NET. It sets file-size limits but no pixel size, so the resizer suggests a passport-shaped size you can change.",
    reviewedAt: REVIEWED,
    maxAgeDays: 180,
    sources: [
      { label: "NTA UGC-NET June 2025 Information Bulletin", url: "https://ugcnet.nta.ac.in/images/information-bulletin-for-ugc-net-june-2025-16042025.pdf" },
      { label: "NTA Joint CSIR-UGC NET June 2025 Information Bulletin", url: "https://csirnet.nta.ac.in/images/infomration-bulletin-of-csir-june-2025.pdf" },
    ],
    presets: [
      {
        id: "photo", label: "Photograph", width: 350, height: 450, minKb: 10, maxKb: 200,
        pixelNote: "NTA sets no pixel size. 350 × 450 px keeps the 3.5 × 4.5 cm passport-photo shape.",
        rules: [
          "Recent photo, in colour or black and white.",
          "80% of the face visible, including the ears, without a mask.",
          "White background.",
        ],
      },
      {
        id: "signature", label: "Signature", width: 350, height: 150, minKb: 4, maxKb: 30,
        pixelNote: "NTA sets no pixel size. 350 × 150 px suits a full signature; change it if needed.",
        rules: [
          "Full signature in running handwriting, on white paper with a blue or black ink pen.",
          "Writing your name in capital letters is not accepted as a signature.",
        ],
      },
    ],
    otherDocuments: [
      "CSIR-NET also asks for some documents as PDFs, for example a category certificate (50–300 KB) if applicable. Check the bulletin for the full list.",
    ],
    faqs: [
      { question: "What is the UGC-NET photo size?", answer: "A JPG between 10 KB and 200 KB, according to the NTA UGC-NET June 2025 bulletin. NTA does not set a pixel size. The photo must show 80% of the face including the ears, without a mask, against a white background." },
      { question: "What is the UGC-NET and CSIR-NET signature size?", answer: "A JPG between 4 KB and 30 KB, in running handwriting with blue or black ink on white paper." },
      { question: "Is a black-and-white photo allowed?", answer: "Yes. The June 2025 bulletins allow the photo in colour or black and white." },
      { question: "Are the limits the same for CSIR-NET?", answer: "Yes. The CSIR-NET June 2025 bulletin uses the same photo (10–200 KB) and signature (4–30 KB) limits as UGC-NET." },
    ],
    keywords: ["ugc net photo size", "ugc net signature size", "csir net photo size", "csir net signature size", "nta photo size", "ugc net photo resize"],
  },
];

export function getExamSpec(slug: string): ExamSpec | undefined {
  return EXAM_SPECS.find(spec => spec.slug === slug);
}
