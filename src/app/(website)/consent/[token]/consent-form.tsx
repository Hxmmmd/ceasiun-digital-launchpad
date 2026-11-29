'use client'

import { useState } from 'react'

interface ConsentFormProps {
  token: string
  channel: string
  status: 'granted' | 'revoked'
  businessName: string
  contactName: string | null
}

export function ConsentForm({ token, channel, status, businessName, contactName }: ConsentFormProps) {
  const [confirmed, setConfirmed] = useState(false)
  const [saving, setSaving] = useState(false)
  const [complete, setComplete] = useState(false)
  const [error, setError] = useState('')
  const actionText = status === 'granted' ? 'agree to receive' : 'want to stop receiving'

  async function submit() {
    if (!confirmed || saving) return
    setSaving(true)
    setError('')
    try {
      const response = await fetch(`/api/public/consent/${encodeURIComponent(token)}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ confirmed: true }),
      })
      const payload = await response.json().catch(() => ({}))
      if (!response.ok) throw new Error(payload.error ?? 'We could not save your choice. Please try again.')
      setComplete(true)
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : 'We could not save your choice. Please try again.')
    } finally {
      setSaving(false)
    }
  }

  if (complete) {
    return <div role="status" className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-sm text-foreground">
      Your choice has been recorded. You can close this page.
    </div>
  }

  return <div className="space-y-5">
    <p className="text-sm leading-6 text-muted-foreground">
      {contactName ? `${contactName}, do you ` : 'Do you '}{actionText} marketing messages from <strong className="font-semibold text-foreground">{businessName}</strong> on <strong className="font-semibold text-foreground">{channel === 'messenger' ? 'Facebook Messenger' : channel}</strong>?
    </p>
    <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-border bg-muted/30 p-4 text-sm leading-5 text-foreground">
      <input
        type="checkbox"
        checked={confirmed}
        onChange={(event) => setConfirmed(event.target.checked)}
        className="mt-0.5 size-4 accent-primary"
      />
      <span>{status === 'granted'
        ? `Yes, I agree to receive marketing messages from ${businessName} on ${channel === 'messenger' ? 'Facebook Messenger' : channel}. I can opt out later.`
        : `Yes, I want to opt out of marketing messages from ${businessName} on ${channel === 'messenger' ? 'Facebook Messenger' : channel}.`}</span>
    </label>
    {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
    <button
      type="button"
      disabled={!confirmed || saving}
      onClick={() => void submit()}
      className="inline-flex h-11 w-full items-center justify-center rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground transition-opacity disabled:cursor-not-allowed disabled:opacity-50"
    >
      {saving ? 'Saving…' : status === 'granted' ? 'Confirm permission' : 'Confirm opt-out'}
    </button>
    <p className="text-xs leading-5 text-muted-foreground">This records your marketing preference with {businessName}. For platform messaging eligibility, the business must also complete any required platform-specific opt-in steps.</p>
  </div>
}
