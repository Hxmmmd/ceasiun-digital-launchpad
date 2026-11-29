"use client";
import { useEffect, useState } from "react";

type State = {
    mode: string;
    persistence: string;
    employees: number;
    counts: Record<string, number>;
    actor: { name: string; role: string };
    actors: Array<{ id: string; name: string; role: string; category: string }>;
};
export default function DemoAdminPage() {
    const [state, setState] = useState<State | null>(null);
    const [error, setError] = useState("");
    const [demoDisabled, setDemoDisabled] = useState(false);
    const [loading, setLoading] = useState(true);
    const [busy, setBusy] = useState(false);
    const [notice, setNotice] = useState("");
    const load = async () => {
        const response = await fetch("/api/team/demo", { cache: "no-store" });
        const data = await response.json();
        if (!response.ok)
            throw new Error(data.error || "Unable to load demo settings.");
        if (!data.demoEnabled) {
            setState(null);
            setDemoDisabled(true);
            setLoading(false);
            return;
        }
        if (!Array.isArray(data.actors) || !data.actor || !data.counts) {
            throw new Error(
                "The demo workspace returned an incomplete response.",
            );
        }
        setDemoDisabled(false);
        setState(data);
        setLoading(false);
    };
    useEffect(() => {
        void load().catch((e) => {
            setError(
                e instanceof Error
                    ? e.message
                    : "Unable to load demo settings.",
            );
            setLoading(false);
        });
    }, []);
    const act = async (body: unknown) => {
        setBusy(true);
        setError("");
        setNotice("");
        try {
            const r = await fetch("/api/team/demo", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(body),
            });
            const d = await r.json();
            if (!r.ok) throw new Error(d.error);
            setNotice(d.message || "Demo settings updated.");
            await load();
        } catch (e) {
            setError(e instanceof Error ? e.message : "Demo operation failed.");
        } finally {
            setBusy(false);
        }
    };
    const importFile = async (file: File) => {
        setBusy(true);
        setError("");
        try {
            await act({ action: "import", data: await file.text() });
        } finally {
            setBusy(false);
        }
    };
    return (
        <main className="mx-auto max-w-6xl space-y-6 p-6 text-white">
            <header>
                <p className="text-xs uppercase tracking-[.24em] text-teal-300">
                    Administration
                </p>
                <h1 className="mt-2 text-3xl font-semibold">Demo workspace</h1>
                <p className="mt-2 text-slate-400">
                    Manage local sample data and test team permissions without a
                    database connection.
                </p>
            </header>
            {error && (
                <div
                    role="alert"
                    className="rounded-xl border border-red-400/30 bg-red-950/30 p-4 text-red-200"
                >
                    {error}
                </div>
            )}
            {notice && (
                <div
                    role="status"
                    className="rounded-xl border border-teal-400/30 bg-teal-950/30 p-4 text-teal-100"
                >
                    {notice}
                </div>
            )}
            {loading && (
                <p role="status" className="text-slate-400">
                    Loading demo workspace…
                </p>
            )}
            {demoDisabled && !loading && (
                <section className="rounded-2xl border border-amber-400/30 bg-amber-950/20 p-5">
                    <h2 className="text-lg font-medium text-amber-100">
                        Demo controls are unavailable
                    </h2>
                    <p className="mt-2 text-sm leading-6 text-slate-300">
                        Demo controls are disabled while the workspace is using
                        database mode. To open the local demo workspace, start
                        the app with <code>npm run dev</code> and make sure
                        BUSINESS_DATA_MODE is not set to database.
                    </p>
                </section>
            )}
            {state && (
                <>
                    <section className="grid gap-4 md:grid-cols-3">
                        {[
                            ["Data mode", state.mode],
                            ["Storage", state.persistence],
                            ["Employees", state.employees],
                        ].map(([label, value]) => (
                            <article
                                key={label}
                                className="rounded-2xl border border-white/10 bg-white/[.03] p-5"
                            >
                                <div className="text-sm text-slate-400">
                                    {label}
                                </div>
                                <div className="mt-2 text-xl font-semibold">
                                    {value}
                                </div>
                            </article>
                        ))}
                    </section>
                    <section className="rounded-2xl border border-white/10 p-5">
                        <h2 className="text-xl font-medium">
                            Current demo user
                        </h2>
                        <p className="mt-2 text-slate-400">
                            {state.actor.name} · {state.actor.role}
                        </p>
                        <label className="mt-4 block max-w-lg text-sm text-slate-300">
                            Test as another employee
                            <select
                                className="mt-2 w-full rounded-lg border border-white/10 bg-[#121923] p-3"
                                defaultValue={state.actor.name}
                                onChange={(e) => {
                                    const person = state.actors.find(
                                        (a) => a.name === e.target.value,
                                    );
                                    if (person)
                                        void act({
                                            action: "actor",
                                            actorId: person.id,
                                        });
                                }}
                            >
                                {state.actors.map((person) => (
                                    <option key={person.id} value={person.name}>
                                        {person.name} · {person.role} ·{" "}
                                        {person.category}
                                    </option>
                                ))}
                            </select>
                        </label>
                    </section>
                    <section className="rounded-2xl border border-white/10 p-5">
                        <h2 className="text-xl font-medium">Workspace data</h2>
                        <div className="mt-3 flex flex-wrap gap-3">
                            {Object.entries(state.counts).map(
                                ([key, value]) => (
                                    <span
                                        key={key}
                                        className="rounded-full bg-white/5 px-3 py-1 text-sm capitalize text-slate-300"
                                    >
                                        {key}: {value}
                                    </span>
                                ),
                            )}
                        </div>
                        <div className="mt-5 flex flex-wrap gap-3">
                            <button
                                disabled={busy}
                                onClick={() => {
                                    window.location.href =
                                        "/api/team/demo?export=1";
                                }}
                                className="rounded-lg bg-white/10 px-4 py-2"
                            >
                                Export demo data
                            </button>
                            <label className="cursor-pointer rounded-lg bg-white/10 px-4 py-2">
                                Import demo data
                                <input
                                    type="file"
                                    accept="application/json,.json"
                                    className="hidden"
                                    disabled={busy}
                                    onChange={(e) => {
                                        const file = e.target.files?.[0];
                                        if (file) void importFile(file);
                                        e.currentTarget.value = "";
                                    }}
                                />
                            </label>
                            <button
                                disabled={busy}
                                onClick={() => {
                                    if (
                                        window.confirm(
                                            "Replace local demo changes with the original sample records?",
                                        )
                                    )
                                        void act({ action: "reset" });
                                }}
                                className="rounded-lg border border-amber-400/30 px-4 py-2 text-amber-100"
                            >
                                Restore original sample data
                            </button>
                        </div>
                        <p className="mt-4 text-xs leading-5 text-slate-500">
                            Demo records live only in this development
                            workspace. Database mode is configured separately
                            and is never selected as a production fallback.
                        </p>
                        <p className="mt-2 text-xs leading-5 text-slate-500">
                            To switch to PostgreSQL later, set
                            BUSINESS_DATA_MODE=database in the development
                            environment and restart after the database is ready.
                        </p>
                    </section>
                </>
            )}
        </main>
    );
}
