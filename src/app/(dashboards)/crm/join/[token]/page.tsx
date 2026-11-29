import Link from "next/link";

export default function CrmInvitationRetiredPage() {
  return (
    <main className="mx-auto flex min-h-[60vh] max-w-xl items-center px-4 py-12">
      <section className="w-full rounded-2xl border border-border bg-card p-7 shadow-sm">
        <p className="text-xs font-semibold uppercase tracking-[.18em] text-muted-foreground">Customer Operations</p>
        <h1 className="mt-2 text-2xl font-semibold">Team account required</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          CRM access uses your Ceasiun Team account. Ask a Team Super Admin to add or update your account, then sign in here.
        </p>
        <Link className="mt-5 inline-flex rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground" href="/auth">
          Sign in to Team
        </Link>
      </section>
    </main>
  );
}
