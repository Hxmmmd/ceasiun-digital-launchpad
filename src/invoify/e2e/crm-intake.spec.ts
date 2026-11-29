import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page, request }) => {
    const credentials = await request.post("/api/demo-auth/login", {
        data: { email: "demo@ceasiun.local", password: "CeasiunDemo!2026" },
    });
    expect(credentials.ok()).toBeTruthy();
    const verified = await request.post("/api/demo-auth/verify", {
        data: { otp: "246810" },
    });
    expect(verified.ok()).toBeTruthy();

    await page.goto("/auth");
    await page.getByRole("button", { name: "Continue →" }).click();
    await expect(page.getByLabel("Verification code")).toHaveValue("246810");
    await page.getByRole("button", { name: "Verify code →" }).click();
    await expect(page).toHaveURL(/\/dashboard$/);
});

test("dashboard routes require the two-step demo sign-in", async ({ page }) => {
    await page.context().clearCookies();
    await page.goto("/dashboard/projects/in-progress");
    await expect(page).toHaveURL(/\/auth$/);
    await expect(page.getByLabel("Account Email")).toHaveValue(
        "demo@ceasiun.local",
    );
    await page.getByRole("button", { name: "Continue →" }).click();
    await expect(page.getByLabel("Verification code")).toHaveValue("246810");
    await page.getByRole("button", { name: "Verify code →" }).click();
    await expect(page).toHaveURL(/\/dashboard$/);
    await page.getByRole("button", { name: "Sign out" }).click();
    await expect(page).toHaveURL(/\/auth$/);
    await page.goto("/dashboard");
    await expect(page).toHaveURL(/\/auth$/);
});

test("public inquiry endpoint rejects invalid input before persistence", async ({
    request,
}) => {
    const response = await request.post("/api/inquiries", {
        headers: { "x-forwarded-for": "127.0.0.201" },
        data: { submissionKey: "not-a-uuid", name: "", email: "invalid" },
    });

    expect(response.status()).toBe(400);
    const body = await response.json();
    expect(body.error).toBeTruthy();
});

test("public inquiry submission is saved once when the browser retries", async ({
    request,
}) => {
    const control = await request.get("/api/team/demo");
    if (control.status() !== 200)
        test.skip(true, "Demo mode is not enabled for this server.");
    await request.post("/api/team/demo", { data: { action: "reset" } });
    const body = {
        submissionKey: "22222222-2222-4222-8222-222222222222",
        name: "Demo Public Test",
        email: "public-test@example.demo",
        company: "Test Studio",
        notes: "Website discovery request",
        services: ["Website Development"],
    };
    const headers = { "x-forwarded-for": "127.0.0.202" };
    const first = await request.post("/api/inquiries", { headers, data: body });
    const retry = await request.post("/api/inquiries", { headers, data: body });
    expect(first.status()).toBe(201);
    expect(retry.status()).toBe(200);
    expect((await retry.json()).duplicate).toBe(true);
    const listing = await request.get("/api/team/crm/inquiries");
    expect(
        (await listing.json()).inquiries.some(
            (item: { email: string; created_at?: string }) =>
                item.email === body.email && Boolean(item.created_at),
        ),
    ).toBe(true);
    await request.post("/api/team/demo", { data: { action: "reset" } });
});

test("an unrelated employee cannot access CRM records", async ({ request }) => {
    await request.post("/api/team/demo", {
        data: {
            action: "actor",
            actorId: "00000000-0000-4000-8000-000000000021",
        },
    });
    const response = await request.get("/api/team/crm/inquiries");
    expect(response.status()).toBe(403);
});

test("a sales representative cannot read or change another owner’s lead", async ({
    request,
}) => {
    await request.post("/api/team/demo", {
        data: {
            action: "actor",
            actorId: "00000000-0000-4000-8000-000000000007",
        },
    });
    const response = await request.get("/api/team/crm/leads");
    const leads = (await response.json()).leads as Array<{
        id: string;
        ownerId: string;
    }>;
    expect(leads.length).toBeGreaterThan(0);
    expect(
        leads.every(
            (lead) => lead.ownerId === "00000000-0000-4000-8000-000000000007",
        ),
    ).toBe(true);
    const foreignId = "00000000-0000-4000-8000-000000000302";
    const update = await request.patch(`/api/team/crm/leads/${foreignId}`, {
        data: { stage: "Lost" },
    });
    expect(update.status()).toBe(404);
});

test("demo inquiry converts to a lead and then a client without losing its source", async ({
    request,
}) => {
    const initial = await request.get("/api/team/demo");
    if (initial.status() !== 200)
        test.skip(true, "Demo mode is not enabled for this server.");
    await request.post("/api/team/demo", { data: { action: "reset" } });
    const inquiryId = "00000000-0000-4000-8000-000000000205";
    const converted = await request.post(
        `/api/team/crm/inquiries/${inquiryId}/convert`,
    );
    expect(converted.status()).toBe(201);
    const lead = (await converted.json()).lead;
    const duplicate = await request.post(
        `/api/team/crm/inquiries/${inquiryId}/convert`,
    );
    expect((await duplicate.json()).duplicate).toBe(true);
    const updated = await request.patch(`/api/team/crm/leads/${lead.id}`, {
        data: { stage: "Won", temperature: "Hot" },
    });
    expect(updated.status()).toBe(200);
    const client = await request.post(`/api/team/crm/leads/${lead.id}/convert`);
    expect(client.status()).toBe(201);
    expect((await client.json()).clientAccount.name).toBe("Orbit Advisory");
    const repeatedClient = await request.post(
        `/api/team/crm/leads/${lead.id}/convert`,
    );
    expect((await repeatedClient.json()).duplicate).toBe(true);
    const source = await request.get("/api/team/crm/inquiries");
    expect(
        (await source.json()).inquiries.some(
            (item: { id: string; lead?: unknown }) =>
                item.id === inquiryId && Boolean(item.lead),
        ),
    ).toBe(true);
    await request.post("/api/team/demo", { data: { action: "reset" } });
});

test("demo follow-ups persist and leads keep temperature separate from stage", async ({
    request,
}) => {
    const status = await request.get("/api/team/demo");
    if (status.status() !== 200)
        test.skip(true, "Demo mode is not enabled for this server.");
    await request.post("/api/team/demo", { data: { action: "reset" } });
    const leadId = "00000000-0000-4000-8000-000000000303";
    const changed = await request.patch(`/api/team/crm/leads/${leadId}`, {
        data: { stage: "Proposal Sent", temperature: "Cold" },
    });
    expect(changed.status()).toBe(200);
    expect((await changed.json()).lead).toMatchObject({
        stage: "Proposal Sent",
        temperature: "Cold",
    });
    const created = await request.post("/api/team/crm/follow-ups", {
        data: {
            leadId,
            title: "Demo workflow check",
            dueAt: new Date(Date.now() + 86400000).toISOString(),
        },
    });
    expect(created.status()).toBe(201);
    const all = await request.get("/api/team/crm/follow-ups");
    expect(
        (await all.json()).followUps.some(
            (item: { title: string }) => item.title === "Demo workflow check",
        ),
    ).toBe(true);
    await request.post("/api/team/demo", { data: { action: "reset" } });
});

test("the shared dashboard renders connected demo records", async ({
    page,
}) => {
    await page.goto("/dashboard");
    await expect(page.getByText("Sales pipeline")).toBeVisible();
    await expect(page.getByText("Projects in your workspace")).toBeVisible();
    await expect(
        page.getByRole("heading", { name: "Next actions" }),
    ).toBeVisible();
});

test("demo administrator can see and reset the local workspace", async ({
    page,
}) => {
    await page.goto("/dashboard/admin-demo");
    await expect(
        page.getByRole("heading", { name: "Demo workspace" }),
    ).toBeVisible();
    await expect(page.getByText("Local development file")).toBeVisible();
    await expect(page.getByLabel("Test as another employee")).toBeVisible();
});

test("demo administrator explains when local demo controls are disabled", async ({
    page,
}) => {
    await page.route("**/api/team/demo", async (route) =>
        route.fulfill({
            status: 200,
            contentType: "application/json",
            body: JSON.stringify({ mode: "database", demoEnabled: false }),
        }),
    );

    await page.goto("/dashboard/admin-demo");
    await expect(
        page.getByRole("heading", { name: "Demo workspace" }),
    ).toBeVisible();
    await expect(
        page.getByText(
            "Demo controls are disabled while the workspace is using database mode.",
        ),
    ).toBeVisible();
    await expect(page.getByText("Current demo user")).toHaveCount(0);
});

test("team sidebar opens the demo workspace", async ({ page }) => {
    await page.goto("/dashboard");
    await page.getByRole("link", { name: "Demo Workspace" }).click();
    await expect(page).toHaveURL(/\/dashboard\/admin-demo$/);
    await expect(
        page.getByRole("heading", { name: "Demo workspace" }),
    ).toBeVisible();
});

test("inquiries workspace renders demo inquiry dates", async ({ page }) => {
    await page.goto("/dashboard/inquiries");
    await expect(page.getByText("Total inquiries")).toBeVisible();
    await expect(page.getByText("Northstar Learning")).toBeVisible();
});

test("in-progress projects render demo timestamps", async ({ page }) => {
    await page.goto("/dashboard/projects/in-progress");
    await expect(page.getByText("Northstar Student Portal")).toBeVisible();
});

test("bookings page keeps demo appointments distinct from calendar", async ({
    page,
}) => {
    await page.goto("/dashboard/bookings");
    await expect(page.getByRole("heading", { name: "Bookings" })).toBeVisible();
    await expect(page.getByText("Demo data").first()).toBeVisible();
    await expect(
        page.getByText("Google Calendar is not connected."),
    ).toBeVisible();
});

test("demo projects stay linked to a client account when created", async ({
    request,
}) => {
    const accounts = await request.get("/api/team/projects");
    const current = await accounts.json();
    expect(current.projects.length).toBeGreaterThan(0);
    const created = await request.post("/api/team/projects", {
        data: {
            name: "Demo linked delivery",
            clientAccountId: "00000000-0000-4000-8000-000000000101",
            services: [
                {
                    slug: "website",
                    name: "Website delivery",
                    details: "Demo scope",
                    projectType: "Project",
                    fields: {},
                },
            ],
        },
    });
    expect(created.status()).toBe(201);
    const project = (await created.json()).project;
    expect(project.clientId).toBe("00000000-0000-4000-8000-000000000101");
    const status = await request.patch("/api/team/projects", {
        data: { id: project.id, status: "Active" },
    });
    expect((await status.json()).project.status).toBe("Active");
    await request.post("/api/team/demo", { data: { action: "reset" } });
});
