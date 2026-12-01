import { test, expect } from "@playwright/test";
import { PDFDocument, StandardFonts } from "pdf-lib";
import QRCode from "qrcode";
import JSZip from "jszip";
// These checks are the network audit for the published expansion tools: any upload or external request fails the test.
test.describe("Tool expansion", () => {
    test.beforeEach(async ({ page }) => {
        const errors: string[] = [], uploads: string[] = [], external: string[] = [];
        page.on("pageerror", error => errors.push(error.message));
        page.on("request", request => {
            if (!["GET", "HEAD"].includes(request.method()))
                uploads.push(request.method());
            if (!request.url().startsWith("http://127.0.0.1:3100") && !/^(blob:|data:)/.test(request.url()))
                external.push(request.url());
        });
        await page.addInitScript(() => { window.matchMedia = query => ({ matches: query.includes("prefers-reduced-motion"), media: query, onchange: null, addListener() { }, removeListener() { }, addEventListener() { }, removeEventListener() { }, dispatchEvent() { return true; } }); });
        page.on("close", () => { expect(errors).toEqual([]); expect(uploads).toEqual([]); expect(external).toEqual([]); });
    });
    async function pdf() {
        const doc = await PDFDocument.create(), font = await doc.embedFont(StandardFonts.Helvetica);
        for (const text of ["First page hello", "Second page world"])
            doc.addPage([200, 300]).drawText(text, { x: 10, y: 100, size: 12, font });
        return Buffer.from(await doc.save());
    }
    test("PDF text extraction, in-tab handoff and published indexing", async ({ page }) => {
        await page.goto("/tools/pdf-to-text", { waitUntil: "networkidle" });
        await expect(page.locator('meta[name="robots"]')).not.toHaveAttribute("content", /noindex/);
        await expect(page.getByText("Development preview")).toHaveCount(0);
        await page.getByLabel("Choose file", { exact: true }).setInputFiles({ name: "synthetic.pdf", mimeType: "application/pdf", buffer: await pdf() });
        await page.getByRole("button", { name: "Extract text", exact: true }).click();
        await expect(page.getByLabel("Result text")).toHaveValue(/First page hello/);
        await page.getByRole("link", { name: "Count tokens", exact: true }).click();
        await expect(page.getByText("Imported from another tool", { exact: false })).toBeVisible();
        await expect(page.locator("textarea").first()).toHaveValue(/First page hello/);
    });
    test("PDF image rendering downloads real PNG output", async ({ page }) => {
        await page.goto("/tools/pdf-to-image", { waitUntil: "networkidle" });
        await page.getByLabel("Choose file", { exact: true }).setInputFiles({ name: "synthetic.pdf", mimeType: "application/pdf", buffer: await pdf() });
        await page.getByLabel("Pages (blank", { exact: false }).fill("2");
        await page.getByLabel("Image format").selectOption("image/png");
        await page.getByRole("button", { name: "Export images" }).click();
        const download = page.waitForEvent("download");
        await page.getByRole("button", { name: "Download page-002.png", exact: true }).click();
        expect((await download).suggestedFilename()).toBe("page-002.png");
    });
    test("CSV strings survive conversion; JSON differences expose paths", async ({ page }) => {
        await page.goto("/tools/csv-json-converter", { waitUntil: "networkidle" });
        await page.getByLabel("Source data").fill('id,name\n00123,"A,B"');
        await page.getByRole("button", { name: "Convert data" }).click();
        await expect(page.getByLabel("Result text")).toHaveValue(/"00123"/);
        await page.goto("/tools/text-json-diff", { waitUntil: "networkidle" });
        await page.getByLabel("Comparison mode").selectOption("true");
        await page.getByLabel("Original text").fill('{"a":1}');
        await page.getByLabel("Changed text").fill('{"a":2}');
        await page.getByRole("button", { name: "Compare", exact: true }).click();
        await expect(page.getByLabel("Result text")).toHaveValue(/"path": "\/a"/);
        await page.getByLabel("Changed text").fill('{"a":1,"a":2}');
        await page.getByRole("button", { name: "Compare", exact: true }).click();
        await expect(page.locator(".expansion-workspace").getByRole("alert")).toContainText("Duplicate");
    });
    test("metadata inspection and exact crop export", async ({ page }) => {
        const buffer = await QRCode.toBuffer("synthetic", { width: 100 });
        await page.goto("/tools/image-metadata", { waitUntil: "networkidle" });
        await page.getByLabel("Choose file", { exact: true }).setInputFiles({ name: "synthetic.png", mimeType: "image/png", buffer });
        await page.getByRole("button", { name: "Inspect metadata", exact: true }).click();
        await expect(page.getByLabel("Result text")).toHaveValue(/metadataBlocks/);
        await page.goto("/tools/image-cropper", { waitUntil: "networkidle" });
        await page.getByLabel("Choose file", { exact: true }).setInputFiles({ name: "synthetic.png", mimeType: "image/png", buffer });
        await expect(page.getByRole("group", { name: "Crop selection", exact: true })).toBeVisible();
        await page.getByRole("combobox", { name: /aspect ratio/i }).selectOption("1");
        await page.getByRole("button", { name: "Rotate right 90 degrees" }).click();
        await page.getByRole("button", { name: "Resize crop bottom right" }).focus();
        await page.keyboard.press("Shift+ArrowLeft");
        await page.getByRole("button", { name: "Crop and export" }).click();
        await expect(page.getByAltText("Cropped output preview")).toBeVisible();
        await expect(page.getByText("90 × 90 pixels", { exact: false })).toBeVisible();
    });
    test("OCR recognizes printed text with self-hosted assets and supports editing", async ({ page }) => {
        test.setTimeout(120_000);
        await page.goto("/tools/image-to-text", { waitUntil: "networkidle" });
        const png = await page.evaluate(async () => {
            const canvas = document.createElement("canvas");
            canvas.width = 800; canvas.height = 220;
            const ctx = canvas.getContext("2d")!;
            ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, 800, 220);
            ctx.fillStyle = "#000"; ctx.font = "48px serif"; ctx.fillText("The quick brown fox", 40, 120);
            const blob = await new Promise<Blob>(resolve => canvas.toBlob(b => resolve(b!), "image/png"));
            return Array.from(new Uint8Array(await blob.arrayBuffer()));
        });
        await page.getByLabel("Choose file", { exact: true }).setInputFiles({ name: "printed.png", mimeType: "image/png", buffer: Buffer.from(png) });
        await page.getByLabel(/Load the local OCR engine/).check();
        await page.getByRole("button", { name: "Extract text", exact: true }).click();
        await expect(page.getByLabel("Result text")).toHaveValue(/quick brown fox/i, { timeout: 90_000 });
        await page.getByLabel("Result text").fill("Edited text");
        await expect(page.getByLabel("Result text")).toHaveValue("Edited text");
    });
    test("exam page presets reach the official KB range, including the minimum", async ({ page }) => {
        await page.goto("/exam-photo-signature-size/ibps", { waitUntil: "networkidle" });
        await expect(page.locator('meta[name="robots"]')).not.toHaveAttribute("content", /noindex/);
        await page.getByRole("radio", { name: "Signature" }).click();
        const png = await page.evaluate(async () => {
            const canvas = document.createElement("canvas");
            canvas.width = 600; canvas.height = 250;
            const ctx = canvas.getContext("2d")!;
            ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, 600, 250);
            ctx.strokeStyle = "#000"; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(40, 180); ctx.lineTo(560, 90); ctx.stroke();
            const blob = await new Promise<Blob>(resolve => canvas.toBlob(b => resolve(b!), "image/png"));
            return Array.from(new Uint8Array(await blob.arrayBuffer()));
        });
        await page.locator('input[type="file"]').setInputFiles({ name: "signature.png", mimeType: "image/png", buffer: Buffer.from(png) });
        await expect(page.locator("#ps-w")).toHaveValue("140");
        await expect(page.locator("#ps-h")).toHaveValue("60");
        await expect(page.locator("#ps-min")).toHaveValue("10");
        await expect(page.locator("#ps-kb")).toHaveValue("20");
        await page.getByRole("button", { name: /Resize to Target KB/ }).click();
        await expect(page.getByText(/Within your limits: 140×60 px/)).toBeVisible();
        const download = page.waitForEvent("download");
        await page.getByRole("button", { name: /Download JPG/ }).click();
        const path = await (await download).path();
        const size = (await import("node:fs")).statSync(path).size;
        expect(size).toBeGreaterThanOrEqual(10 * 1024);
        expect(size).toBeLessThanOrEqual(20 * 1000);
    });
    test("DOCX Markdown, hash vector, timezone and DST errors", async ({ page }) => {
        const zip = new JSZip();
        zip.file("word/document.xml", '<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body><w:p><w:pPr><w:pStyle w:val="Heading1"/></w:pPr><w:r><w:t>Sample heading</w:t></w:r></w:p></w:body></w:document>');
        await page.goto("/tools/document-to-markdown", { waitUntil: "networkidle" });
        await page.getByLabel("Choose file", { exact: true }).setInputFiles({ name: "sample.docx", mimeType: "application/vnd.openxmlformats-officedocument.wordprocessingml.document", buffer: await zip.generateAsync({ type: "nodebuffer" }) });
        await page.getByRole("button", { name: "Convert to Markdown" }).click();
        await expect(page.getByLabel("Result text")).toHaveValue("# Sample heading");
        await page.goto("/tools/file-hash-checker", { waitUntil: "networkidle" });
        await page.getByLabel("Choose file", { exact: true }).first().setInputFiles({ name: "abc.txt", mimeType: "text/plain", buffer: Buffer.from("abc") });
        await page.getByRole("button", { name: "Calculate SHA-256" }).click();
        await expect(page.getByLabel("Result text")).toHaveValue("ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad");
        await page.goto("/tools/timestamp-timezone-converter", { waitUntil: "networkidle" });
        await page.getByRole("button", { name: "Convert time" }).click();
        await expect(page.getByLabel("Result text")).toHaveValue(/1970-01-01T00:00:00.000Z/);
        await page.getByLabel("Input type").selectOption("wall");
        await page.getByLabel("Local date and time", { exact: true }).fill("2026-03-08T02:30");
        await page.getByLabel("Source time zone").fill("America/New_York");
        await page.getByRole("button", { name: "Convert time" }).click();
        await expect(page.locator(".expansion-workspace").getByRole("alert")).toContainText("does not exist");
    });
});
