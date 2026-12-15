import Image from "next/image";
import { redirect } from "next/navigation";
import {
    ArrowUpRight,
    BriefcaseBusiness,
    Building2,
    FolderKanban,
} from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getDashboardSession } from "@/lib/dashboard-auth.server";
import ClientPortalSignOut from "./ClientPortalSignOut";
import { resolvePrimaryRole } from "@/lib/application-roles";

export const dynamic = "force-dynamic";

function dateLabel(value: Date) {
    return new Intl.DateTimeFormat("en", {
        dateStyle: "medium",
        timeZone: "UTC",
    }).format(value);
}

function safeWebsiteUrl(value: string | null) {
    if (!value) return null;
    try {
        const url = new URL(
            value.startsWith("http") ? value : `https://${value}`,
        );
        return url.protocol === "https:" || url.protocol === "http:"
            ? url.toString()
            : null;
    } catch {
        return null;
    }
}

export default async function ClientPortalPage() {
    const session = await getDashboardSession();
    if (!session || !session.user.twoFactorEnabled) redirect("/auth");
    if (session.user.mustChangePassword && !session.user.isBootstrapAdmin)
        redirect("/auth/change-password");
    if (
        resolvePrimaryRole(session.user) !== "CLIENT" &&
        session.user.role !== "client"
    )
        redirect("/dashboard");

    const membership = await prisma.clientMembership.findUnique({
        where: { userId: session.user.id },
        select: {
            organizationId: true,
            organization: {
                select: {
                    name: true,
                    website: true,
                },
            },
        },
    });

    const organization = membership?.organization;
    const websiteUrl = safeWebsiteUrl(organization?.website ?? null);
    const assignments = membership
        ? await prisma.projectClientMembership.findMany({
              where: {
                  userId: session.user.id,
                  project: {
                      OR: [
                          { organizationId: membership.organizationId },
                          {
                              clientAccount: {
                                  organizationId: membership.organizationId,
                                  status: "Active",
                              },
                          },
                      ],
                  },
              },
              orderBy: { createdAt: "desc" },
              select: {
                  membershipRole: true,
                  project: {
                      select: {
                          id: true,
                          name: true,
                          status: true,
                          updatedAt: true,
                      },
                  },
              },
          })
        : [];
    const projects = assignments.map(({ project, membershipRole }) => ({
        ...project,
        accountId: membershipRole,
    }));

    return (
        <main className="min-h-screen bg-[#080b0b] text-white">
            <div className="pointer-events-none fixed inset-0 opacity-35 [background-image:linear-gradient(rgba(79,189,176,.08)_1px,transparent_1px),linear-gradient(90deg,rgba(79,189,176,.08)_1px,transparent_1px)] [background-size:48px_48px]" />
            <div className="relative mx-auto w-full max-w-6xl px-5 py-7 sm:px-8 lg:px-10">
                <header className="flex items-center justify-between border-b border-white/10 pb-6">
                    <div className="flex items-center gap-3">
                        <Image
                            src="/ceasiun-logo.svg"
                            alt=""
                            width={30}
                            height={30}
                        />
                        <span className="text-xs font-semibold tracking-[.22em] text-white/90">
                            CEASIUN{" "}
                            <span className="text-white/35">/ CLIENT</span>
                        </span>
                    </div>
                    <ClientPortalSignOut />
                </header>

                <section className="py-12 sm:py-16">
                    <p className="mb-3 text-[10px] font-medium uppercase tracking-[.24em] text-[#68d4c6]">
                        PRIVATE CLIENT WORKSPACE
                    </p>
                    <h1 className="max-w-3xl text-3xl font-medium tracking-[-.045em] sm:text-5xl">
                        Your work, in one place.
                    </h1>
                    <p className="mt-4 max-w-xl text-sm leading-6 text-white/50">
                        Project updates shared with your organization appear
                        here.
                    </p>
                </section>

                {!organization ? (
                    <section className="rounded-2xl border border-white/10 bg-white/[.025] p-7 sm:p-10">
                        <Building2 className="mb-5 text-[#68d4c6]" size={22} />
                        <h2 className="text-lg font-medium">
                            Workspace setup in progress
                        </h2>
                        <p className="mt-2 max-w-lg text-sm leading-6 text-white/50">
                            This account is not linked to a client organization
                            yet. Contact your Ceasiun account manager to finish
                            the setup.
                        </p>
                    </section>
                ) : (
                    <>
                        <section className="grid gap-4 sm:grid-cols-2">
                            <div className="rounded-2xl border border-white/10 bg-white/[.025] p-6">
                                <Building2
                                    className="mb-5 text-[#68d4c6]"
                                    size={19}
                                />
                                <p className="text-[10px] uppercase tracking-[.18em] text-white/40">
                                    ORGANIZATION
                                </p>
                                <h2 className="mt-2 text-xl font-medium">
                                    {organization.name}
                                </h2>
                                {websiteUrl && (
                                    <a
                                        className="mt-2 inline-flex items-center gap-1 text-xs text-[#68d4c6] hover:underline"
                                        href={websiteUrl}
                                        target="_blank"
                                        rel="noreferrer"
                                    >
                                        Visit website <ArrowUpRight size={13} />
                                    </a>
                                )}
                            </div>
                            <div className="rounded-2xl border border-white/10 bg-white/[.025] p-6">
                                <FolderKanban
                                    className="mb-5 text-[#68d4c6]"
                                    size={19}
                                />
                                <p className="text-[10px] uppercase tracking-[.18em] text-white/40">
                                    SHARED PROJECTS
                                </p>
                                <h2 className="mt-2 text-xl font-medium">
                                    {projects.length}
                                </h2>
                                <p className="mt-1 text-xs text-white/45">
                                    Active project updates linked to your
                                    organization
                                </p>
                            </div>
                        </section>

                        <section className="mt-10">
                            <div className="mb-4 flex items-end justify-between gap-4">
                                <div>
                                    <p className="text-[10px] uppercase tracking-[.2em] text-white/40">
                                        DELIVERY
                                    </p>
                                    <h2 className="mt-1 text-xl font-medium">
                                        Project updates
                                    </h2>
                                </div>
                            </div>
                            {projects.length ? (
                                <div className="overflow-hidden rounded-2xl border border-white/10 bg-white/[.02]">
                                    {projects.map((project, index) => (
                                        <article
                                            key={`${project.accountId}:${project.id}`}
                                            className={`flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between ${index ? "border-t border-white/[.07]" : ""}`}
                                        >
                                            <div className="flex items-start gap-3">
                                                <BriefcaseBusiness
                                                    className="mt-1 text-[#68d4c6]"
                                                    size={16}
                                                />
                                                <div>
                                                    <h3 className="text-sm font-medium">
                                                        {project.name}
                                                    </h3>
                                                    <p className="mt-1 text-xs text-white/40">
                                                        Updated{" "}
                                                        {dateLabel(
                                                            project.updatedAt,
                                                        )}
                                                    </p>
                                                </div>
                                            </div>
                                            <span className="w-fit rounded-full border border-[#68d4c6]/20 bg-[#68d4c6]/[.06] px-3 py-1 text-[10px] text-[#8ce0d5]">
                                                {project.status}
                                            </span>
                                        </article>
                                    ))}
                                </div>
                            ) : (
                                <div className="rounded-2xl border border-dashed border-white/10 p-7 text-sm text-white/45">
                                    No active project updates have been shared
                                    yet.
                                </div>
                            )}
                        </section>
                    </>
                )}

                <footer className="mt-16 border-t border-white/10 pt-5 text-xs text-white/35">
                    Client workspace access is scoped to your organization.
                    Sessions expire after 24 hours.
                </footer>
            </div>
        </main>
    );
}
