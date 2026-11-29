type LegacyRecord = Record<string, unknown>;

const demoClientIds = new Set([
    "cli-cedar",
    "cli-meridian",
    "cli-olive",
    "cli-atlas",
    "cli-northstar",
    "cli-stonegate",
    "cli-bloom",
    "cli-harbor",
    "cli-morrow",
    "cli-brightpath",
]);

export function isDemoLegacyClient(record: LegacyRecord) {
    const id = typeof record.id === "string" ? record.id : "";
    const notes =
        typeof record.internalNotes === "string"
            ? record.internalNotes.toLowerCase()
            : "";
    return (
        id.startsWith("demo-") ||
        demoClientIds.has(id) ||
        notes.includes("demo client record")
    );
}

export function isDemoLegacyInquiry(record: LegacyRecord) {
    const id = typeof record.id === "string" ? record.id : "";
    const notes =
        typeof record.internalNotes === "string"
            ? record.internalNotes.toLowerCase()
            : "";
    return id.startsWith("demo-") || notes.includes("demo inquiry");
}
