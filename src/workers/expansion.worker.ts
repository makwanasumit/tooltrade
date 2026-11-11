import { csvToJson, jsonToCsv } from "@/features/expansion/csvEngine";
import { jsonDiff, strictJson, textDiff } from "@/features/expansion/diffEngine";
import { hashFile } from "@/features/expansion/hashEngine";
export type ExpansionRequest = {
    action: "csv";
    source: string;
    reverse: boolean;
    delimiter: string;
    header: boolean;
    escape: boolean;
} | {
    action: "diff";
    before: string;
    after: string;
    json: boolean;
    ignoreWhitespace: boolean;
} | {
    action: "hash";
    file: Blob;
};
export async function executeExpansion(req: ExpansionRequest) {
    if (req.action === "csv")
        return req.reverse ? jsonToCsv(req.source, req.delimiter, req.escape) : JSON.stringify(csvToJson(req.source, req.delimiter, req.header), null, 2);
    if (req.action === "hash")
        return hashFile(req.file);
    return req.json ? JSON.stringify(jsonDiff(strictJson(req.before), strictJson(req.after)), null, 2) : textDiff(req.before, req.after, req.ignoreWhitespace).map(line => `${line.kind === "added" ? "+" : line.kind === "removed" ? "-" : " "} ${line.text}`).join("\n");
}
self.onmessage = async (event: MessageEvent<ExpansionRequest>) => {
    try {
        self.postMessage({ ok: true, value: await executeExpansion(event.data) });
    }
    catch (e) {
        self.postMessage({ ok: false, error: e instanceof Error ? e.message : "Processing failed." });
    }
};
