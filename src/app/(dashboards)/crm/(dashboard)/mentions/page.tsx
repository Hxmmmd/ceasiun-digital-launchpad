'use client'

import { useCallback, useEffect, useState } from 'react'
import Link from 'next/link'
import { AtSign, Instagram, RefreshCw, Search, Send } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@wacrm/components/ui/button'
import { Input } from '@wacrm/components/ui/input'
import { cn } from '@wacrm/lib/utils'

type Mention = {
  id: string
  type: 'comment' | 'caption'
  externalId: string
  mediaId: string
  text: string
  authorUsername: string | null
  authorExternalId: string | null
  contactId: string | null
  externalCreatedAt: string | null
  replyStatus: 'open' | 'sending' | 'completed' | 'failed' | 'unknown'
  replyText: string | null
  repliedAt: string | null
  connection: { displayName: string | null; status: string }
  contacts: { name: string | null } | null
}

const STATUSES = ['all', 'open', 'completed', 'failed', 'unknown'] as const

export default function MentionsPage() {
  const [mentions, setMentions] = useState<Mention[]>([])
  const [status, setStatus] = useState<(typeof STATUSES)[number]>('all')
  const [query, setQuery] = useState('')
  const [appliedQuery, setAppliedQuery] = useState('')
  const [offset, setOffset] = useState(0)
  const [hasMore, setHasMore] = useState(false)
  const [loading, setLoading] = useState(true)
  const [busyId, setBusyId] = useState<string | null>(null)
  const [drafts, setDrafts] = useState<Record<string, string>>({})

  const load = useCallback(async (nextOffset = 0) => {
    setLoading(true)
    const params = new URLSearchParams({ offset: String(nextOffset) })
    if (status !== 'all') params.set('status', status)
    if (appliedQuery) params.set('q', appliedQuery)
    try {
      const response = await fetch(`/crm/api/meta/mentions?${params}`, { cache: 'no-store' })
      const payload = await response.json().catch(() => ({}))
      if (!response.ok) throw new Error(payload.error ?? `Request failed (${response.status})`)
      const page = (payload.mentions ?? []) as Mention[]
      setMentions((current) => nextOffset > 0 ? [...current, ...page] : page)
      setOffset(nextOffset)
      setHasMore(Boolean(payload.hasMore))
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Could not load Instagram mentions.')
    } finally {
      setLoading(false)
    }
  }, [status, appliedQuery])

  useEffect(() => { void load() }, [load])

  const reply = async (mention: Mention) => {
    const text = (drafts[mention.id] ?? '').trim()
    if (!text) return
    setBusyId(mention.id)
    try {
      const response = await fetch(`/crm/api/meta/mentions/${mention.id}/reply`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ text }),
      })
      const result = await response.json().catch(() => ({}))
      if (!response.ok && response.status !== 202) throw new Error(result.error ?? `Reply failed (${response.status})`)
      toast.success(result.status === 'completed' ? 'Instagram mention reply sent.' : 'Instagram has not confirmed the reply. Check Instagram before taking another action.')
      setDrafts((current) => ({ ...current, [mention.id]: '' }))
      await load()
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Could not reply to this mention.')
      await load()
    } finally {
      setBusyId(null)
    }
  }

  return (
    <div className="flex h-full min-h-0 flex-col bg-background">
      <header className="border-b border-border px-4 py-5 sm:px-6">
        <div className="mx-auto flex max-w-5xl items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2"><AtSign className="h-5 w-5 text-primary" /><h1 className="text-lg font-semibold text-foreground">Instagram mentions</h1></div>
            <p className="mt-1 text-sm text-muted-foreground">Review comment and caption mentions. Replies use Instagram’s mentions endpoint, with one recorded attempt per interaction.</p>
          </div>
          <Button variant="outline" size="sm" onClick={() => void load()} disabled={loading}><RefreshCw className={cn('mr-2 h-4 w-4', loading && 'animate-spin')} />Refresh</Button>
        </div>
      </header>
      <main className="mx-auto flex min-h-0 w-full max-w-5xl flex-1 flex-col gap-4 overflow-y-auto p-4 sm:p-6">
        <div className="flex flex-wrap items-center gap-2">
          {STATUSES.map((value) => <button key={value} type="button" onClick={() => setStatus(value)} className={cn('rounded-full border px-3 py-1.5 text-xs capitalize', status === value ? 'border-primary/40 bg-primary/10 text-primary' : 'border-border text-muted-foreground hover:bg-muted')}>{value === 'all' ? 'All mentions' : value}</button>)}
        </div>
        <form onSubmit={(event) => { event.preventDefault(); setAppliedQuery(query.trim()) }} className="flex gap-2">
          <div className="relative flex-1"><Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" /><Input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search mention or username" className="border-border bg-card pl-9" /></div>
          <Button type="submit" variant="secondary">Search</Button>
        </form>
        {loading && mentions.length === 0 ? <p className="py-12 text-center text-sm text-muted-foreground">Loading mentions…</p> : mentions.length === 0 ? <div className="rounded-xl border border-dashed border-border py-12 text-center"><Instagram className="mx-auto mb-2 h-5 w-5 text-muted-foreground" /><p className="text-sm font-medium">No Instagram mentions found</p><p className="mt-1 text-xs text-muted-foreground">Mentions arrive when the connected account receives an @mention in a comment or caption.</p></div> : (
          <div className="space-y-3">
            {mentions.map((mention) => <article key={mention.id} className="rounded-xl border border-border bg-card p-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground"><span className="inline-flex items-center gap-1"><Instagram className="h-3.5 w-3.5" />{mention.connection.displayName || 'Instagram account'}</span><span>·</span><span className="capitalize">{mention.type} mention</span><span>·</span><span>{mention.externalCreatedAt ? new Date(mention.externalCreatedAt).toLocaleString() : 'Time unavailable'}</span></div>
                  <p className="mt-2 whitespace-pre-wrap text-sm">{mention.text}</p>
                  <p className="mt-2 text-xs text-muted-foreground">{mention.authorUsername ? `@${mention.authorUsername}` : 'Instagram user'} · media {mention.mediaId}{mention.contacts?.name ? ` · contact: ${mention.contacts.name}` : ''}{mention.contactId ? <Link className="ml-2 text-primary hover:underline" href={`/crm/contacts?c=${encodeURIComponent(mention.contactId)}`}>Open contact</Link> : null}</p>
                </div>
                <span className={cn('rounded-full px-2 py-1 text-xs capitalize', mention.replyStatus === 'completed' ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400' : mention.replyStatus === 'unknown' ? 'bg-amber-500/10 text-amber-700 dark:text-amber-400' : 'bg-muted text-muted-foreground')}>{mention.replyStatus}</span>
              </div>
              {mention.replyText && <p className="mt-3 rounded-md bg-muted/50 p-2 text-xs"><span className="font-medium">Reply:</span> {mention.replyText}</p>}
              {mention.replyStatus === 'open' && <div className="mt-3 flex gap-2"><Input value={drafts[mention.id] ?? ''} onChange={(event) => setDrafts((current) => ({ ...current, [mention.id]: event.target.value }))} maxLength={1000} placeholder="Write a public Instagram reply" className="bg-background" /><Button onClick={() => void reply(mention)} disabled={busyId === mention.id || !(drafts[mention.id] ?? '').trim()}><Send className="mr-2 h-4 w-4" />Reply</Button></div>}
              {mention.replyStatus === 'unknown' && <p className="mt-3 text-xs text-amber-700 dark:text-amber-400">Delivery is uncertain. Check the Instagram post before taking any further action; this screen will not resend it.</p>}
            </article>)}
            {hasMore && <div className="flex justify-center"><Button variant="outline" onClick={() => void load(offset + 50)} disabled={loading}>Load more</Button></div>}
          </div>
        )}
      </main>
    </div>
  )
}
