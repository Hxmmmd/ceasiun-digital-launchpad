import { redirect } from "next/navigation";
import { getDashboardSession } from "@/lib/dashboard-auth.server";
import { resolvePrimaryRole } from "@/lib/application-roles";
import { prisma } from "@/lib/prisma";
import ClientPortalSignOut from "@/app/client-portal/ClientPortalSignOut";

export const dynamic = "force-dynamic";

const money = (amount: { toString(): string }, currency: string) =>
    new Intl.NumberFormat("en", { style: "currency", currency }).format(
        Number(amount.toString()),
    );

export default async function AffiliateDashboardPage() {
    const session = await getDashboardSession();
    if (
        !session ||
        !session.user.twoFactorEnabled ||
        (session.user.mustChangePassword && !session.user.isBootstrapAdmin)
    )
        redirect("/auth");
    if (resolvePrimaryRole(session.user) !== "AFFILIATE_MARKETER")
        redirect("/dashboard");

    const profile = await prisma.affiliateProfile.findUnique({
        where: { userId: session.user.id },
        include: {
            referrals: {
                orderBy: { createdAt: "desc" },
                include: {
                    lead: { select: { stage: true } },
                    commission: {
                        select: { amount: true, currency: true, status: true },
                    },
                },
            },
            commissions: {
                select: { amount: true, currency: true, status: true },
            },
        },
    });
    if (!profile?.isActive) redirect("/auth");
    const counts = {
        referrals: profile.referrals.length,
        converted: profile.referrals.filter(
            (item) => item.status === "CONVERTED",
        ).length,
        pending: profile.referrals.filter((item) => item.status === "PENDING")
            .length,
        approved: profile.commissions.filter(
            (item) => item.status === "APPROVED",
        ).length,
        paid: profile.commissions.filter((item) => item.status === "PAID")
            .length,
    };
    const referralUrl = `${process.env.NEXT_PUBLIC_SITE_URL || ""}/?ref=${encodeURIComponent(profile.code)}`;

    return (
        <main className="min-h-screen bg-[#080b0b] px-5 py-8 text-white sm:px-8">
            <div className="mx-auto max-w-6xl">
                <header className="flex items-center justify-between border-b border-white/10 pb-6">
                    <div>
                        <p className="text-xs uppercase tracking-[.2em] text-teal-300">
                            Affiliate workspace
                        </p>
                        <h1 className="mt-2 text-3xl font-semibold">
                            Welcome, {session.user.name}
                        </h1>
                    </div>
                    <ClientPortalSignOut />
                </header>
                <section className="mt-7 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                    {[
                        ["Referrals", counts.referrals],
                        ["Converted", counts.converted],
                        ["Pending", counts.pending],
                        ["Approved commissions", counts.approved],
                    ].map(([label, value]) => (
                        <article
                            key={String(label)}
                            className="rounded-xl border border-white/10 bg-white/[.03] p-5"
                        >
                            <p className="text-sm text-white/60">{label}</p>
                            <p className="mt-2 text-3xl font-semibold">
                                {value}
                            </p>
                        </article>
                    ))}
                </section>
                <section className="mt-5 rounded-xl border border-white/10 bg-white/[.03] p-5">
                    <h2 className="font-semibold">Your referral link</h2>
                    <p className="mt-2 break-all text-sm text-teal-200">
                        {referralUrl}
                    </p>
                    <p className="mt-2 text-xs text-white/50">
                        Code: {profile.code} · {counts.paid} paid commissions
                    </p>
                </section>
                <section className="mt-5 overflow-hidden rounded-xl border border-white/10">
                    <div className="border-b border-white/10 p-5">
                        <h2 className="font-semibold">Referral history</h2>
                    </div>
                    {profile.referrals.length ? (
                        <div className="divide-y divide-white/10">
                            {profile.referrals.map((referral) => (
                                <article
                                    key={referral.id}
                                    className="grid gap-2 p-5 sm:grid-cols-3"
                                >
                                    <span>
                                        {referral.lead?.stage ||
                                            "Prospect"}
                                    </span>
                                    <span className="text-white/60">
                                        {referral.status}
                                    </span>
                                    <span className="text-right text-white/70">
                                        {referral.commission
                                            ? `${money(referral.commission.amount, referral.commission.currency)} · ${referral.commission.status}`
                                            : "No commission recorded"}
                                    </span>
                                </article>
                            ))}
                        </div>
                    ) : (
                        <p className="p-5 text-sm text-white/55">
                            No referrals have been attributed to this account
                            yet.
                        </p>
                    )}
                </section>
            </div>
        </main>
    );
}
