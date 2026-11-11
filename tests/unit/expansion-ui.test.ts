import { describe, expect, it } from "vitest";
import React from "react";
import { renderToString } from "react-dom/server";
import { PdfToImageTool, PdfToTextTool, DocumentMarkdownTool } from "@/features/expansion/PdfTools";
import { CsvJsonTool, TextJsonDiffTool } from "@/features/expansion/DataTools";
import { ImageCropperTool, ImageMetadataTool } from "@/features/expansion/ImageTools";
import { FileHashTool, TimestampTimezoneTool } from "@/features/expansion/UtilityTools";
import { HeicConverterTool, ImageToTextTool, QrReaderTool } from "@/features/expansion/OptionalTools";
import { documentToMarkdown } from "@/features/expansion/documentEngine";
import { Blob as NodeBlob } from "node:buffer";
import JSZip from "jszip";
import { setHandoff, clearHandoff } from "@/lib/tools/handoff";
describe("tool workspaces and document conversion", () => {
    for (const Component of [PdfToImageTool, PdfToTextTool, DocumentMarkdownTool, CsvJsonTool, TextJsonDiffTool, ImageCropperTool, ImageMetadataTool, FileHashTool, TimestampTimezoneTool, HeicConverterTool, ImageToTextTool, QrReaderTool]) {
        it(`${Component.name} renders input controls and status without browser-only render side effects`, () => {
            const html = renderToString(React.createElement(Component));
            expect(html).toContain('role="status"');
            expect(html).toContain("<label");
            expect(html).not.toContain("undefined");
        });
    }
    it("converts DOCX headings and tables, escaping source HTML without executing it", async () => {
        const zip = new JSZip();
        zip.file("word/document.xml", '<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body><w:p><w:pPr><w:pStyle w:val="Heading1"/></w:pPr><w:r><w:t>Hello &lt;script&gt;</w:t></w:r></w:p><w:tbl><w:tr><w:tc><w:p><w:r><w:t>A</w:t></w:r></w:p></w:tc></w:tr><w:tr><w:tc><w:p><w:r><w:t>00123</w:t></w:r></w:p></w:tc></w:tr></w:tbl></w:body></w:document>');
        const file = new NodeBlob([await zip.generateAsync({ type: "uint8array" })]) as unknown as Blob;
        const result = await documentToMarkdown(file);
        expect(result.text).toContain("# Hello \\<script\\>");
        expect(result.text).toContain("| 00123 |");
        expect(result.notes?.join(" ")).toContain("omitted");
    });
    it("keeps DOCX tabs, line breaks, list levels and multi-paragraph cells readable", async () => {
        const zip = new JSZip();
        zip.file("word/document.xml", '<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body><w:p><w:pPr><w:pStyle w:val="Title"/></w:pPr><w:r><w:t>Report</w:t></w:r></w:p><w:p><w:r><w:t>Hello</w:t></w:r><w:r><w:tab/><w:t>world</w:t></w:r><w:r><w:br/><w:t>next</w:t></w:r></w:p><w:p><w:pPr><w:numPr><w:ilvl w:val="1"/><w:numId w:val="1"/></w:numPr></w:pPr><w:r><w:t>Nested</w:t></w:r></w:p><w:tbl><w:tr><w:tc><w:p><w:r><w:t>H</w:t></w:r></w:p></w:tc></w:tr><w:tr><w:tc><w:p><w:r><w:t>1</w:t></w:r></w:p><w:p><w:r><w:t>2</w:t></w:r></w:p></w:tc></w:tr></w:tbl></w:body></w:document>');
        const file = new NodeBlob([await zip.generateAsync({ type: "uint8array" })]) as unknown as Blob;
        const result = await documentToMarkdown(file);
        expect(result.text).toContain("# Report");
        expect(result.text).toContain("Hello world  \nnext");
        expect(result.text).toContain("  - Nested");
        expect(result.text).toContain("| 1<br>2 |");
    });
    it("rejects oversized handoffs and permits clearing in-memory transfers", () => {
        expect(() => setHandoff("word-counter", { text: "x".repeat(26 * 1024 * 1024) })).toThrow("25 MB");
        setHandoff("word-counter", { text: "synthetic text" });
        clearHandoff();
    });
});
