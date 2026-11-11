import { strictJson } from "./diffEngine";
import { textLimit } from "./core";
/** RFC 4180-style finite-state parser; quoted newlines and escaped quotes are data. */
export function parseCsv(source: string, delimiter = ","): string[][] {
    textLimit(source, 10000000);
    if (![",", ";", "\t", "|"].includes(delimiter))
        throw new Error("Choose a supported delimiter.");
    source = source.replace(/^\uFEFF/, "");
    if (!source)
        return [];
    const rows: string[][] = [];
    let row: string[] = [], field = "", quoted = false, closed = false;
    const cell = () => { row.push(field); field = ""; closed = false; };
    const line = () => { cell(); rows.push(row); row = []; if (rows.length > 100000)
        throw new Error("Maximum 100,000 rows."); };
    for (let i = 0; i < source.length; i++) {
        const c = source[i];
        if (quoted) {
            if (c === '"' && source[i + 1] === '"') {
                field += '"';
                i++;
            }
            else if (c === '"') {
                quoted = false;
                closed = true;
            }
            else
                field += c;
        }
        else if (c === delimiter)
            cell();
        else if (c === "\n" || c === "\r") {
            if (c === "\r" && source[i + 1] === "\n")
                i++;
            line();
        }
        else if (c === '"') {
            if (field || closed)
                throw new Error(`Unexpected quote at character ${i + 1}.`);
            quoted = true;
        }
        else {
            if (closed)
                throw new Error(`Unexpected text after a closing quote at character ${i + 1}.`);
            field += c;
        }
    }
    if (quoted)
        throw new Error("Unclosed quoted field.");
    if (field || row.length || closed || !/[\r\n]$/.test(source))
        line();
    const width = rows[0]?.length;
    if (rows.some(r => r.length !== width))
        throw new Error("Rows have different column counts. Check the delimiter and quotes.");
    return rows;
}
export function csvToJson(source: string, delimiter: string, header: boolean) {
    const rows = parseCsv(source, delimiter);
    if (!header || rows.length === 0)
        return rows;
    const keys = rows.shift()!;
    if (keys.some(k => !k.trim()) || new Set(keys).size !== keys.length)
        throw new Error("Column headers must be nonempty and unique.");
    return rows.map(row => Object.fromEntries(keys.map((key, i) => [key, row[i]])));
}
export function jsonToCsv(source: string, delimiter: string, escapeFormulas: boolean): string {
    textLimit(source, 10000000);
    const data: unknown = strictJson(source, 10_000_000);
    if (!Array.isArray(data))
        throw new Error("JSON must be an array of objects or arrays.");
    if (data.length > 100000)
        throw new Error("Maximum 100,000 rows.");
    if (!data.length)
        return "";
    const arrays = Array.isArray(data[0]);
    if (data.some(row => arrays ? !Array.isArray(row) : !row || typeof row !== "object" || Array.isArray(row)))
        throw new Error("Do not mix objects, arrays, or scalar rows.");
    const keys = arrays ? [] : [...new Set(data.flatMap(row => Object.keys(row)))];
    const rows: unknown[][] = arrays ? data : [keys, ...data.map(row => keys.map(key => row[key]))];
    const quote = (value: unknown) => {
        if (value !== null && typeof value === "object")
            throw new Error("Nested values are unsupported; flatten them explicitly before exporting.");
        let text = value === undefined || value === null ? "" : String(value);
        if (escapeFormulas && /^[\s]*[=+\-@\t\r]/.test(text))
            text = "'" + text;
        return /["\r\n]/.test(text) || text.includes(delimiter) ? '"' + text.replaceAll('"', '""') + '"' : text;
    };
    if (arrays && rows.some(row => row.length !== rows[0]!.length))
        throw new Error("Array rows must have equal lengths.");
    return rows.map(row => row.map(quote).join(delimiter)).join("\r\n");
}
