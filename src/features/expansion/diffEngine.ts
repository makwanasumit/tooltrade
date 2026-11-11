import { textLimit } from "./core";
export type Difference = {
    kind: "added" | "removed" | "changed";
    path: string;
    before?: unknown;
    after?: unknown;
};
// Validate object keys and numbers before JSON.parse can discard information.
export function strictJson(source: string, maxCharacters = 200_000): unknown {
    textLimit(source, maxCharacters);
    const tokens = source.match(/"(?:[^"\\]|\\.)*"|-?(?:0|[1-9]\d*)(?:\.\d+)?(?:[eE][+-]?\d+)?|true|false|null|[{}\[\]:,]|\S/g) ?? [];
    let p = 0;
    function visit(depth = 0): void {
        if (depth > 100)
            throw new Error("JSON nesting exceeds 100 levels.");
        const token = tokens[p++];
        if (token === "{") {
            const keys = new Set<string>();
            while (tokens[p] !== "}" && p < tokens.length) {
                const key = JSON.parse(tokens[p++]!);
                if (keys.has(key))
                    throw new Error(`Duplicate key: ${key}. Use text comparison.`);
                keys.add(key);
                p++;
                visit(depth + 1);
                if (tokens[p] !== ",")
                    break;
                p++;
            }
            p++;
        }
        else if (token === "[") {
            while (tokens[p] !== "]" && p < tokens.length) {
                visit(depth + 1);
                if (tokens[p] !== ",")
                    break;
                p++;
            }
            p++;
        }
        else if (token && /^-?\d/.test(token) && (!Number.isFinite(Number(token)) || (Number.isInteger(Number(token)) && !Number.isSafeInteger(Number(token))))) {
            throw new Error("A number exceeds JavaScript integer precision. Use text comparison.");
        }
    }
    const value = JSON.parse(source); // Validate syntax before token traversal.
    visit();
    return value;
}
export function jsonDiff(a: unknown, b: unknown, path = ""): Difference[] {
    if (Object.is(a, b))
        return [];
    if (!a || !b || typeof a !== "object" || typeof b !== "object" || Array.isArray(a) !== Array.isArray(b))
        return [{ kind: "changed", path, before: a, after: b }];
    const x = a as Record<string, unknown>, y = b as Record<string, unknown>;
    return [...new Set([...Object.keys(x), ...Object.keys(y)])].flatMap(key => {
        const child = `${path}/${key.replaceAll("~", "~0").replaceAll("/", "~1")}`;
        if (!Object.hasOwn(x, key))
            return [{ kind: "added" as const, path: child, after: y[key] }];
        if (!Object.hasOwn(y, key))
            return [{ kind: "removed" as const, path: child, before: x[key] }];
        return jsonDiff(x[key], y[key], child);
    });
}
export function textDiff(a: string, b: string, ignoreWhitespace: boolean) {
    textLimit(a, 100000);
    textLimit(b, 100000);
    const x = a.split(/\r\n|\n|\r/), y = b.split(/\r\n|\n|\r/);
    if (x.length * y.length > 1000000)
        throw new Error("Comparison exceeds one million line pairs. Compare smaller sections.");
    const norm = (s: string) => ignoreWhitespace ? s.replace(/\s+/g, " ").trim() : s;
    const dp = Array.from({ length: x.length + 1 }, () => new Uint32Array(y.length + 1));
    for (let i = x.length - 1; i >= 0; i--)
        for (let j = y.length - 1; j >= 0; j--)
            dp[i]![j]! = norm(x[i]!) === norm(y[j]!) ? dp[i + 1]![j + 1]! + 1 : Math.max(dp[i + 1]![j]!, dp[i]![j + 1]!);
    const result: {
        kind: "same" | "added" | "removed";
        text: string;
    }[] = [];
    let i = 0, j = 0;
    while (i < x.length || j < y.length) {
        if (i < x.length && j < y.length && norm(x[i]!) === norm(y[j]!)) {
            result.push({ kind: "same", text: x[i++]! });
            j++;
        }
        else if (j < y.length && (i === x.length || dp[i]![j + 1]! >= dp[i + 1]![j]!))
            result.push({ kind: "added", text: y[j++]! });
        else
            result.push({ kind: "removed", text: x[i++]! });
    }
    return result;
}
