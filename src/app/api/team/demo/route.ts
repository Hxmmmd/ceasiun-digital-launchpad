import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { z } from "zod";
import { isDemoMode } from "@/lib/business-data-mode";
import { getDemoActor, getDemoAdminActor } from "@/lib/demo-actor";
import { getDemoBusinessRepository } from "@/lib/business-repository";

const requestSchema = z.discriminatedUnion("action", [
    z.object({ action: z.literal("reset") }),
    z.object({ action: z.literal("import"), data: z.string().max(5_000_000) }),
    z.object({ action: z.literal("actor"), actorId: z.string().uuid() }),
]);
export async function GET(request: Request) {
    if (!isDemoMode())
        return NextResponse.json({ mode: "database", demoEnabled: false });
    const actor = await getDemoAdminActor();
    if (!actor || !["Super Admin", "Admin"].includes(actor.role))
        return NextResponse.json(
            { error: "Administrator access required." },
            { status: 403 },
        );
    if (new URL(request.url).searchParams.get("export") === "1")
        return new Response(await getDemoBusinessRepository().export(), {
            headers: {
                "Content-Type": "application/json",
                "Content-Disposition":
                    "attachment; filename=ceasiun-demo-export.json",
            },
        });
    const data = await getDemoBusinessRepository().read();
    const activeActor = await getDemoActor();
    const counts = {
        clients: data.clients.length,
        inquiries: data.inquiries.length,
        leads: data.leads.length,
        projects: data.projects.length,
        tasks: data.tasks.length,
        expenses: data.expenses.length,
        supportTickets: data.supportTickets.length,
    };
    return NextResponse.json({
        mode: "demo",
        demoEnabled: true,
        persistence: "Local development file",
        employees: data.employees.length,
        counts,
        actor: activeActor
            ? {
                  id: activeActor.id,
                  name: activeActor.name,
                  role: activeActor.role,
              }
            : { id: actor.id, name: actor.name, role: actor.role },
        actors: data.employees.map(({ id, name, role, category }) => ({
            id,
            name,
            role,
            category,
        })),
    });
}
export async function POST(request: Request) {
    if (!isDemoMode())
        return NextResponse.json(
            { error: "Demo controls are disabled in database mode." },
            { status: 404 },
        );
    const actor = await getDemoAdminActor();
    if (!actor || !["Super Admin", "Admin"].includes(actor.role))
        return NextResponse.json(
            { error: "Administrator access required." },
            { status: 403 },
        );
    const parsed = requestSchema.safeParse(
        await request.json().catch(() => null),
    );
    if (!parsed.success)
        return NextResponse.json(
            { error: "Invalid demo control request." },
            { status: 400 },
        );
    try {
        if (parsed.data.action === "reset") {
            await getDemoBusinessRepository().reset();
            return NextResponse.json({
                ok: true,
                message: "Demo seed data restored.",
            });
        }
        if (parsed.data.action === "import") {
            await getDemoBusinessRepository().import(parsed.data.data);
            return NextResponse.json({
                ok: true,
                message: "Demo data imported.",
            });
        }
        if (parsed.data.action !== "actor")
            return NextResponse.json(
                { error: "Unknown demo action." },
                { status: 400 },
            );
        const actorId = "actorId" in parsed.data ? parsed.data.actorId : "";
        const data = await getDemoBusinessRepository().read();
        if (!data.employees.some((employee) => employee.id === actorId))
            return NextResponse.json(
                { error: "Demo employee not found." },
                { status: 404 },
            );
        const jar = await cookies();
        if (["Super Admin", "Admin"].includes(actor.role))
            jar.set("ceasiun_demo_manager", actor.id, {
                httpOnly: true,
                sameSite: "lax",
                secure: false,
                path: "/",
                maxAge: 60 * 60 * 8,
            });
        jar.set("ceasiun_demo_actor", actorId, {
            httpOnly: true,
            sameSite: "lax",
            secure: false,
            path: "/",
            maxAge: 60 * 60 * 8,
        });
        return NextResponse.json({ ok: true });
    } catch (error) {
        return NextResponse.json(
            {
                error:
                    error instanceof Error
                        ? error.message
                        : "Demo operation failed.",
            },
            { status: 400 },
        );
    }
}
