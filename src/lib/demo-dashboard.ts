import { getDemoActor } from "@/lib/demo-actor";
import { getDemoBusinessRepository } from "@/lib/business-repository";

export async function getDemoDashboardData() {
    const actor = await getDemoActor();
    if (!actor) return null;
    const data = await getDemoBusinessRepository().read();
    const team = ["Super Admin", "Admin", "Manager"].includes(actor.role);
    const leads = data.leads.filter(
        (lead) => team || lead.ownerId === actor.id,
    );
    const projects = data.projects.filter(
        (project) => team || project.ownerId === actor.id,
    );
    const followUps = data.followUps.filter(
        (item) =>
            item.status === "Open" &&
            (team ||
                item.assignedToId === actor.id ||
                leads.some((lead) => lead.id === item.leadId)),
    );
    const tasks = data.tasks.filter(
        (task) =>
            team ||
            task.ownerId === actor.id ||
            projects.some((project) => project.id === task.projectId),
    );
    const income = data.transactions
        .filter((entry) => entry.kind === "Income")
        .reduce((sum, entry) => sum + Number(entry.amount || 0), 0);
    const expenses = data.expenses.reduce(
        (sum, entry) => sum + Number(entry.amount || 0),
        0,
    );
    const overdue = followUps.filter(
        (item) => new Date(String(item.dueAt)).getTime() < Date.now(),
    );
    return {
        actor: { name: actor.name, role: actor.role },
        stats: {
            leads: leads.length,
            hotLeads: leads.filter((lead) => lead.temperature === "Hot").length,
            projects: projects.length,
            openTasks: tasks.filter((task) => task.status !== "Completed")
                .length,
            overdueFollowUps: overdue.length,
            clients: data.clients.filter(
                (client) => team || client.ownerId === actor.id,
            ).length,
            recordedIncome: income,
            recordedExpenses: expenses,
        },
        priorities: [
            ...overdue.map((item) => ({
                id: item.id,
                title: String(item.title),
                kind: "Overdue follow-up",
                dueAt: String(item.dueAt),
            })),
            ...tasks
                .filter((task) => task.status !== "Completed")
                .slice(0, 5)
                .map((task) => ({
                    id: task.id,
                    title: String(task.title),
                    kind: "Project task",
                    dueAt: String(task.dueAt),
                })),
        ].slice(0, 6),
        recentProjects: projects.slice(0, 4).map((project) => ({
            id: project.id,
            name: String(project.name),
            status: String(project.status),
            progress: Number(project.progress || 0),
            client: String(
                data.clients.find((client) => client.id === project.clientId)
                    ?.name || "Unlinked",
            ),
        })),
    };
}
