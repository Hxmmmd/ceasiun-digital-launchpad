import assert from "node:assert/strict";
import { afterEach, test } from "node:test";
import { rm } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import {
    readDemoData,
    resetDemoData,
    updateDemoData,
    exportDemoData,
    importDemoData,
} from "../src/lib/demo-store.ts";

const file = new URL("./fixtures/demo-store-test.json", import.meta.url);
process.env.CEASIUN_DEMO_DATA_FILE = fileURLToPath(file);

afterEach(async () => {
    await rm(file, { force: true });
    await rm(new URL(`${file.pathname}.tmp`, import.meta.url), {
        force: true,
    }).catch(() => {});
});

test("demo repository seeds connected records and persists edits", async () => {
    const initial = await readDemoData();
    assert.equal(initial.employees.length, 21);
    assert.ok(
        initial.projects.every((project) =>
            initial.clients.some((client) => client.id === project.clientId),
        ),
    );
    await updateDemoData((draft) => {
        draft.leads[0].temperature = "Hot";
    });
    assert.equal((await readDemoData()).leads[0].temperature, "Hot");
});

test("demo reset restores seeds and export/import validates the format", async () => {
    await updateDemoData((draft) => {
        draft.leads = [];
    });
    assert.equal((await readDemoData()).leads.length, 0);
    await resetDemoData();
    const exported = await exportDemoData();
    assert.equal(JSON.parse(exported).version, 1);
    await importDemoData(exported);
    assert.equal((await readDemoData()).leads.length > 0, true);
    await assert.rejects(importDemoData('{"version":99}'), /unsupported/i);
});
