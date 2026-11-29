import type { Metadata } from 'next'
import { prisma } from '@/lib/prisma'
import { verifyCustomerConsentLink } from '@wacrm/lib/marketing/consent-link'
import { ConsentForm } from './consent-form'

export const dynamic = 'force-dynamic'

// Next.js requires this metadata export on the server page; it is not a React component export.
// eslint-disable-next-line react-refresh/only-export-components
export const metadata: Metadata = {
  title: 'Manage marketing message preferences',
  robots: { index: false, follow: false },
  referrer: 'no-referrer',
}

export default async function CustomerConsentPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params
  const payload = verifyCustomerConsentLink(token)
  const contact = payload ? await prisma.wacrmContacts.findFirst({
    where: { id: payload.contactId, accountId: payload.accountId },
    select: { name: true, accounts: { select: { name: true } } },
  }) : null

  if (!payload || !contact) {
    return <main className="flex min-h-[70vh] items-center justify-center px-4 py-12">
      <section className="w-full max-w-md rounded-2xl border border-border bg-card p-7 shadow-lg">
        <h1 className="text-xl font-semibold text-foreground">This link is unavailable</h1>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">The link may have expired or is no longer valid. Ask the business to create a new preference link.</p>
      </section>
    </main>
  }

  const businessName = contact.accounts.name || 'this business'
  const channelName = payload.channel === 'messenger' ? 'Facebook Messenger' : payload.channel

  return <main className="flex min-h-[70vh] items-center justify-center px-4 py-12">
    <section className="w-full max-w-md rounded-2xl border border-border bg-card p-7 shadow-lg">
      <p className="text-xs font-semibold uppercase tracking-wide text-primary">{businessName}</p>
      <h1 className="mt-2 text-2xl font-semibold tracking-tight text-foreground">Marketing message preferences</h1>
      <p className="mt-2 text-sm leading-6 text-muted-foreground">Review the choice below and confirm it to update your preference for {channelName}.</p>
      <div className="mt-6">
        <ConsentForm token={token} channel={payload.channel} status={payload.status} businessName={businessName} contactName={contact.name} />
      </div>
    </section>
  </main>
}
