"use client";

import { useEffect, useMemo, useState } from "react";
import { isDemoLegacyClient, isDemoLegacyInquiry } from "./legacy-crm-filter";

type LegacyRecord = Record<string, unknown>;

export default function CrmLegacyImportPanel({
    inquiries,
    clients,
    snapshot,
}: {
    inquiries: LegacyRecord[];
    clients: LegacyRecord[];
    snapshot: unknown;
}) {
    const eligibleInquiries = useMemo(
        () => inquiries.filter((item) => !isDemoLegacyInquiry(item)),
        [inquiries],
    );
    const eligibleClients = useMemo(
        () => clients.filter((item) => !isDemoLegacyClient(item)),
        [clients],
    );
    const [expanded, setExpanded] = useState(false);
    const [busy, setBusy] = useState(false);
    const [notice, setNotice] = useState("");
    const [error, setError] = useState("");
    const [archiveAvailable, setArchiveAvailable] = useState(false);

    useEffect(() => {
        fetch("/api/team/crm/import", { cache: "no-store" })
            .then(async (response) => (response.ok ? response.json() : null))
            .then((result) =>
                setArchiveAvailable(
                    Array.isArray(result?.archives) &&
                        result.archives.length > 0,
                ),
            )
            .catch(() => setArchiveAvailable(false));
    }, []);
    const importRecords = async () => {
        setBusy(true);
        setNotice("");
        setError("");
        try {
            const response = await fetch("/api/team/crm/import", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    inquiries: eligibleInquiries,
                    clients: eligibleClients,
                    snapshot,
                }),
            });
            const result = await response.json().catch(() => null);
            if (!response.ok)
                throw new Error(
                    result?.error ||
                        "The browser records could not be imported.",
                );
            setNotice(
                `Imported ${result.importedInquiries} inquiries and ${result.importedClients} client accounts. The complete source archive was encrypted and retained.`,
            );
            setArchiveAvailable(true);
        } catch (reason) {
            setError(
                reason instanceof Error
                    ? reason.message
                    : "The browser records could not be imported.",
            );
        } finally {
            setBusy(false);
        }
    };
    const downloadArchive = async () => {
        setError("");
        try {
            const response = await fetch("/api/team/crm/import", {
                cache: "no-store",
            });
            const result = await response.json().catch(() => null);
            if (!response.ok)
                throw new Error(
                    result?.error || "The archive could not be downloaded.",
                );
            const blob = new Blob([JSON.stringify(result.archives, null, 2)], {
                type: "application/json",
            });
            const url = URL.createObjectURL(blob);
            const anchor = document.createElement("a");
            anchor.href = url;
            anchor.download = "ceasiun-browser-archive.json";
            anchor.click();
            URL.revokeObjectURL(url);
        } catch (reason) {
            setError(
                reason instanceof Error
                    ? reason.message
                    : "The archive could not be downloaded.",
            );
        }
    };
    return (
        <section className="rounded-xl border border-white/10 bg-[#101010] p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                    <h2 className="text-sm font-medium text-white">
                        Review records saved in this browser
                    </h2>
                    <p className="mt-1 text-xs text-slate-400">
                        {eligibleInquiries.length} inquiry records ·{" "}
                        {eligibleClients.length} client records ready. Demo
                        examples are excluded.
                    </p>
                </div>
                <button
                    className="rounded-lg border border-white/10 px-3 py-2 text-xs text-slate-200"
                    onClick={() => setExpanded((value) => !value)}
                >
                    {expanded ? "Close review" : "Review before import"}
                </button>
            </div>
            {expanded && (
                <>
                    <div className="mt-3 max-h-48 overflow-auto rounded-lg border border-white/[.06]">
                        {[
                            ...eligibleInquiries.map((record) => ({
                                kind: "Inquiry",
                                record,
                            })),
                            ...eligibleClients.map((record) => ({
                                kind: "Client",
                                record,
                            })),
                        ].map(({ kind, record }, index) => (
                            <div
                                key={`${kind}-${String(record.id)}-${index}`}
                                className="border-b border-white/[.05] px-3 py-2 last:border-0"
                            >
                                <span className="mr-2 rounded bg-white/[.06] px-1.5 py-0.5 text-[9px] uppercase text-slate-400">
                                    {kind}
                                </span>
                                <span className="text-xs text-white">
                                    {String(
                                        record.company ||
                                            record.organizationName ||
                                            record.name ||
                                            "Unnamed record",
                                    )}
                                </span>
                                <span className="ml-2 text-[10px] text-slate-500">
                                    {String(record.email || "")}
                                </span>
                            </div>
                        ))}
                        {eligibleInquiries.length + eligibleClients.length ===
                            0 && (
                            <p className="p-3 text-xs text-slate-500">
                                No user-created legacy CRM records were found.
                            </p>
                        )}
                    </div>
                    <p className="mt-3 text-[11px] leading-relaxed text-slate-500">
                        Import adds shared CRM records. It does not erase the
                        browser copy. In local demo mode, the source archive is
                        not stored on the server; export the demo workspace to
                        keep a separate backup.
                    </p>
                    <button
                        disabled={
                            busy ||
                            eligibleInquiries.length +
                                eligibleClients.length ===
                                0
                        }
                        onClick={() => void importRecords()}
                        className="mt-3 rounded-lg bg-[#00e5bf] px-3 py-2 text-xs font-semibold text-[#06130f] disabled:opacity-40"
                    >
                        {busy ? "Importing…" : "Import reviewed records"}
                    </button>
                </>
            )}
            {notice && (
                <p role="status" className="mt-3 text-xs text-[#9af5e6]">
                    {notice}
                </p>
            )}
            {archiveAvailable && (
                <button
                    onClick={() => void downloadArchive()}
                    className="mt-2 rounded-lg border border-white/10 px-3 py-2 text-xs text-slate-200"
                >
                    Download retained recovery archive (JSON)
                </button>
            )}
            {error && (
                <p role="alert" className="mt-3 text-xs text-red-200">
                    {error}
                </p>
            )}
        </section>
    );
}
