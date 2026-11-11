export function timestampToMs(value: string, unit: "seconds" | "milliseconds") {
    if (value.length > 20)
        throw new Error("Timestamp is outside the supported range.");
    if (!/^-?\d+$/.test(value))
        throw new Error("Enter an integer timestamp with an explicit unit.");
    const ms = BigInt(value) * (unit === "seconds" ? 1000n : 1n);
    if (ms < -8640000000000000n || ms > 8640000000000000n)
        throw new Error("Timestamp is outside the supported Date range.");
    return Number(ms);
}
export function zonedParts(ms: number, zone: string) {
    const parts = new Intl.DateTimeFormat("en-CA", { timeZone: zone, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23" }).formatToParts(new Date(ms));
    const part = (type: string) => parts.find(p => p.type === type)?.value ?? "";
    return `${part("year")}-${part("month")}-${part("day")}T${part("hour")}:${part("minute")}:${part("second")}`;
}
export function wallTimeToMs(value: string, zone: string, choice: "reject" | "earlier" | "later") {
    if (!/^\d{4}-\d\d-\d\dT\d\d:\d\d(?::\d\d)?$/.test(value))
        throw new Error("Enter a local date and time, including hours and minutes.");
    const normalized = value.length === 16 ? value + ":00" : value;
    const naive = Date.parse(normalized + "Z");
    if (!Number.isFinite(naive) || new Date(naive).toISOString().slice(0, 19) !== normalized)
        throw new Error("Invalid calendar date or time.");
    const year = Number(value.slice(0, 4));
    if (year < 1970 || year > 2100)
        throw new Error("Wall-clock conversion supports years 1970–2100.");
    const offsets = new Set<number>();
    for (let hour = -36; hour <= 36; hour++) {
        const instant = naive + hour * 3600000;
        offsets.add(Date.parse(zonedParts(instant, zone) + "Z") - instant);
    }
    const candidates = [...offsets].map(offset => naive - offset).filter(ms => zonedParts(ms, zone) === normalized).sort((a, b) => a - b);
    if (!candidates.length)
        throw new Error("This local time does not exist in that zone (daylight-saving transition). Choose another time.");
    if (candidates.length > 1 && choice === "reject")
        throw new Error("This local time occurs twice. Choose the earlier or later occurrence.");
    return choice === "later" ? candidates[candidates.length - 1]! : candidates[0]!;
}
export function describeInstant(ms: number, zone: string) {
    const iso = new Date(ms).toISOString();
    const display = new Intl.DateTimeFormat("en-GB", { timeZone: zone, dateStyle: "full", timeStyle: "long" }).format(new Date(ms));
    return `UTC: ${iso}\n${zone}: ${display}\nUnix seconds: ${Math.floor(ms / 1000)}\nUnix milliseconds: ${ms}\nTime-zone rules use this browser’s database.`;
}
