'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { Loader2, RefreshCw } from 'lucide-react'
import { getEnglish } from '@wacrm/lib/i18n/translate'
import { useAuth } from '@wacrm/hooks/use-auth'
import type { ChannelCapabilities, CrmChannel } from '@wacrm/lib/channels/capabilities'
import { MetaAppSettingsPanel } from '@wacrm/components/settings/meta-app-settings-panel'

interface Connection {
  id: string
  channel: CrmChannel
  platformAccountId: string
  displayName: string | null
  status: string
  grantedPermissions: string[]
  missingPermissions: string[]
  tokenStatus: 'valid' | 'expiring_soon' | 'expired' | 'unknown'
  tokenExpiresAt: string | null
  connectedAt: string | null
  lastHealthCheckAt: string | null
  lastWebhookAt: string | null
  webhookHealth: {
    pending: number
    processing: number
    failed: number
    oldestPendingAt: string | null
    oldestProcessingAt: string | null
  } | null
  recentWebhookFailures: Array<{
    id: string
    eventType: string
    attempts: number
    manualRetryCount: number
    receivedAt: string
  }>
  metadata: { accountType?: string | null; pageTasks?: string[]; wabaId?: string | null }
}

interface SetupReadiness {
  appId: boolean
  appSecret: boolean
  redirectUri: boolean
  stateSigning: boolean
  tokenEncryption: boolean
}

interface ChannelItem {
  channel: CrmChannel
  label: string
  capabilities: ChannelCapabilities
  setup: SetupReadiness | null
  connections: Connection[]
}

interface PageChoice {
  id: string
  name: string
  tasks: string[]
}

const SETUP_LABELS: Record<keyof SetupReadiness, string> = {
  appId: 'setupAppId',
  appSecret: 'setupAppSecret',
  redirectUri: 'setupRedirect',
  stateSigning: 'setupState',
  tokenEncryption: 'setupEncryption',
}

export function ChannelConnectionsPanel() {
  const t = getEnglish('Settings.channels')
  const { accountRole } = useAuth()
  const router = useRouter()
  const searchParams = useSearchParams()
  const isAdmin = accountRole === 'owner' || accountRole === 'admin'
  const [channels, setChannels] = useState<ChannelItem[] | null>(null)
  const [loadFailed, setLoadFailed] = useState(false)
  const [pendingPages, setPendingPages] = useState<PageChoice[] | null>(null)
  const [pendingFailed, setPendingFailed] = useState(false)
  const [selectedPages, setSelectedPages] = useState<string[]>([])
  const [savingPages, setSavingPages] = useState(false)
  const [pageSaveFailed, setPageSaveFailed] = useState(false)
  const [successMessage, setSuccessMessage] = useState('')
  const [disconnectingId, setDisconnectingId] = useState<string | null>(null)
  const [disconnectFailedId, setDisconnectFailedId] = useState<string | null>(null)
  const [retryingWebhookId, setRetryingWebhookId] = useState<string | null>(null)
  const [webhookRetryFailed, setWebhookRetryFailed] = useState(false)
  const pendingId = searchParams.get('meta_pending')
  const resultCode = searchParams.get('meta_result')

  const loadChannels = useCallback(async () => {
    setLoadFailed(false)
    try {
      const response = await fetch('/crm/api/meta/connections', { cache: 'no-store' })
      if (!response.ok) throw new Error('Connection status request failed')
      const body = await response.json() as { channels?: ChannelItem[] }
      if (!Array.isArray(body.channels)) throw new Error('Connection status response was invalid')
      setChannels(body.channels)
    } catch {
      setLoadFailed(true)
    }
  }, [])

  useEffect(() => {
    if (isAdmin) void loadChannels()
  }, [isAdmin, loadChannels])

  useEffect(() => {
    if (!pendingId || !isAdmin) {
      setPendingPages(null)
      setPendingFailed(false)
      return
    }
    let cancelled = false
    setPendingPages(null)
    setPendingFailed(false)
    setPageSaveFailed(false)
    void fetch(`/crm/api/meta/oauth/pending/${encodeURIComponent(pendingId)}`, { cache: 'no-store' })
      .then(async (response) => {
        if (!response.ok) throw new Error('Page selection expired')
        return response.json() as Promise<{ pages: PageChoice[] }>
      })
      .then((body) => {
        if (cancelled) return
        setPendingPages(body.pages)
        setSelectedPages(body.pages.length === 1 ? [body.pages[0].id] : [])
      })
      .catch(() => {
        if (!cancelled) setPendingFailed(true)
      })
    return () => { cancelled = true }
  }, [pendingId, isAdmin])

  useEffect(() => {
    const messages: Record<string, string> = {
      cancelled: t('oauthCancelled'),
      setup_missing: t('oauthSetupMissing'),
      failed: t('oauthFailed'),
      connection_failed: t('oauthFailed'),
      invalid_state: t('oauthInvalidState'),
      missing_code: t('oauthFailed'),
      professional_account_required: t('oauthProfessionalRequired'),
      no_messenger_pages: t('oauthNoPages'),
      identity_changed: t('oauthIdentityChanged'),
    }
    setSuccessMessage(resultCode === 'connected_instagram' ? t('connectedInstagram') : '')
    if (resultCode && messages[resultCode]) setSuccessMessage(messages[resultCode])
  }, [resultCode, t])

  const setupMissing = useMemo(() => {
    if (!channels) return new Map<CrmChannel, string[]>()
    return new Map(channels
      .filter((item) => item.setup)
      .map((item) => [
        item.channel,
        (Object.keys(item.setup!) as (keyof SetupReadiness)[])
          .filter((key) => !item.setup![key])
          .map((key) => t(SETUP_LABELS[key])),
      ]))
  }, [channels, t])

  async function connectSelectedPages() {
    if (!pendingId || selectedPages.length === 0) return
    setSavingPages(true)
    setPageSaveFailed(false)
    try {
      const response = await fetch(`/crm/api/meta/oauth/pending/${encodeURIComponent(pendingId)}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pageIds: selectedPages }),
      })
      if (!response.ok) throw new Error('Page connection failed')
      const body = await response.json() as { connected?: Array<{ id: string; name: string }> }
      setSuccessMessage(t('connectedCount', { count: body.connected?.length ?? selectedPages.length }))
      const params = new URLSearchParams(searchParams.toString())
      params.delete('meta_pending')
      params.delete('meta_result')
      router.replace(`/dashboard/customer-operations/settings?${params.toString()}`, { scroll: false })
      setPendingPages(null)
      await loadChannels()
    } catch {
      setPageSaveFailed(true)
    } finally {
      setSavingPages(false)
    }
  }

  async function retryWebhookEvent(eventId: string) {
    setRetryingWebhookId(eventId)
    setWebhookRetryFailed(false)
    try {
      const response = await fetch(`/crm/api/meta/webhook-events/${encodeURIComponent(eventId)}/retry`, { method: 'POST' })
      if (!response.ok) throw new Error('Retry failed')
      await loadChannels()
    } catch {
      setWebhookRetryFailed(true)
    } finally {
      setRetryingWebhookId(null)
    }
  }

  async function disconnectConnection(connection: Connection, channelLabel: string) {
    if (!window.confirm(t('disconnectConfirm', {
      account: connection.displayName || connection.platformAccountId,
      channel: channelLabel,
    }))) return
    setDisconnectingId(connection.id)
    setDisconnectFailedId(null)
    try {
      const response = await fetch('/crm/api/meta/connections/' + encodeURIComponent(connection.id), {
        method: 'DELETE',
      })
      if (!response.ok) throw new Error('Disconnect failed')
      setSuccessMessage(t('disconnectSuccess'))
      await loadChannels()
    } catch {
      setDisconnectFailedId(connection.id)
    } finally {
      setDisconnectingId(null)
    }
  }

  if (!isAdmin) {
    return <p className="rounded-xl border border-border bg-card p-5 text-sm text-muted-foreground">{t('adminOnly')}</p>
  }

  return (
    <section className="space-y-5">
      <header>
        <h2 className="text-lg font-semibold text-foreground">{t('title')}</h2>
        <p className="mt-1 max-w-3xl text-sm text-muted-foreground">{t('description')}</p>
      </header>

      {successMessage ? (
        <div role="status" className="rounded-xl border border-border bg-muted/40 px-4 py-3 text-sm text-foreground">
          {successMessage}
        </div>
      ) : null}

      {loadFailed ? (
        <div role="alert" className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-destructive/40 bg-destructive/5 p-4 text-sm">
          <span>{t('loadFailed')}</span>
          <button type="button" onClick={() => void loadChannels()} className="inline-flex items-center gap-2 rounded-lg border border-border px-3 py-2 font-medium hover:bg-muted">
            <RefreshCw className="size-4" />{t('retry')}
          </button>
        </div>
      ) : null}

      {!channels && !loadFailed ? (
        <div className="flex items-center gap-2 rounded-xl border border-border bg-card p-5 text-sm text-muted-foreground">
          <Loader2 className="size-4 animate-spin" />{t('loading')}
        </div>
      ) : null}

      <MetaAppSettingsPanel />

      {channels?.map((item) => {
        const missing = setupMissing.get(item.channel) ?? []
        const canStart = item.channel !== 'whatsapp' && missing.length === 0
        return (
          <article key={item.channel} className="rounded-2xl border border-border bg-card p-5">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <h3 className="text-base font-semibold text-foreground">{item.label}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{item.capabilities.limitations[0]}</p>
              </div>
              {item.channel === 'whatsapp' ? (
                <a href="/dashboard/customer-operations/settings?tab=whatsapp" className="rounded-lg border border-border px-3 py-2 text-sm font-medium hover:bg-muted">
                  {t('manageWhatsApp')}
                </a>
              ) : canStart ? (
                <a href={`/crm/api/meta/oauth/${item.channel}/start`} className="rounded-lg bg-primary px-3 py-2 text-sm font-semibold text-primary-foreground hover:opacity-90">
                  {t('connect', { channel: item.label })}
                </a>
              ) : (
                <button type="button" disabled className="cursor-not-allowed rounded-lg border border-border px-3 py-2 text-sm font-medium text-muted-foreground" title={t('setupNeeded')}>
                  {t('connect', { channel: item.label })}
                </button>
              )}
            </div>

            {missing.length ? (
              <div className="mt-4 rounded-xl bg-muted/50 p-4 text-sm">
                <p className="font-medium text-foreground">{t('setupNeeded')}</p>
                <ul className="mt-2 list-disc space-y-1 pl-5 text-muted-foreground">
                  {missing.map((label) => <li key={label}>{label}</li>)}
                </ul>
              </div>
            ) : null}

            <div className="mt-4 grid gap-3">
              {item.connections.length ? item.connections.map((connection) => (
                <div key={connection.id} className="rounded-xl border border-border/80 p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="font-medium text-foreground">{connection.displayName || connection.platformAccountId}</p>
                      <p className="mt-0.5 text-xs text-muted-foreground">{t('status')}: {connection.status === 'reauth_required' ? t('reauthRequiredShort') : connection.status}</p>
                    </div>
                    <span className="rounded-full bg-muted px-2.5 py-1 text-xs text-muted-foreground">
                      {t(`token${connection.tokenStatus === 'valid' ? 'Valid' : connection.tokenStatus === 'expiring_soon' ? 'Expiring' : connection.tokenStatus === 'expired' ? 'Expired' : 'Unknown'}`)}
                    </span>
                  </div>
                  {connection.status === 'reauth_required' ? (
                    <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-amber-500/40 bg-amber-500/5 px-3 py-2 text-xs">
                      <p className="text-amber-800 dark:text-amber-200">{t('reauthRequired')}</p>
                      {canStart ? (
                        <a href={'/crm/api/meta/oauth/' + item.channel + '/start'} className="font-semibold text-foreground underline underline-offset-2">
                          {t('reconnect')}
                        </a>
                      ) : null}
                    </div>
                  ) : null}
                  {connection.status !== 'disconnected' ? (
                    <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                      {disconnectFailedId === connection.id ? (
                        <p role="alert" className="text-xs text-destructive">{t('disconnectFailed')}</p>
                      ) : null}
                      <button
                        type="button"
                        onClick={() => void disconnectConnection(connection, item.label)}
                        disabled={disconnectingId !== null}
                        className="rounded-md border border-border px-2.5 py-1 text-xs font-medium text-muted-foreground hover:bg-muted disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {disconnectingId === connection.id ? t('disconnecting') : t('disconnect')}
                      </button>
                    </div>
                  ) : null}
                  {connection.missingPermissions.length ? (
                    <p className="mt-3 text-xs text-amber-700 dark:text-amber-300">
                      {t('missingPermissions')}: {connection.missingPermissions.join(', ')}
                    </p>
                  ) : null}
                  {connection.metadata.accountType ? <p className="mt-2 text-xs text-muted-foreground">{t('accountType', { type: connection.metadata.accountType })}</p> : null}
                  {connection.metadata.pageTasks ? <p className="mt-2 text-xs text-muted-foreground">{t('pageTasks', { tasks: connection.metadata.pageTasks.join(', ') })}</p> : null}
                  {!connection.lastHealthCheckAt ? <p className="mt-2 text-xs text-muted-foreground">{t('healthNotChecked')}</p> : null}
                  {connection.webhookHealth ? (() => {
                    const health = connection.webhookHealth
                    const staleBefore = Date.now() - 5 * 60 * 1000
                    const stalePending = health.oldestPendingAt && Date.parse(health.oldestPendingAt) < staleBefore
                    const staleProcessing = health.oldestProcessingAt && Date.parse(health.oldestProcessingAt) < staleBefore
                    const needsAttention = health.failed > 0 || stalePending || staleProcessing
                    return (
                      <div className={`mt-3 rounded-lg border p-3 text-xs ${needsAttention ? 'border-amber-500/40 bg-amber-500/5' : 'border-border bg-muted/30'}`}>
                        <p className="font-medium text-foreground">{t('webhookQueue')}</p>
                        <p className="mt-1 text-muted-foreground">
                          {t('webhookQueueCounts', { pending: health.pending, processing: health.processing, failed: health.failed })}
                        </p>
                        {stalePending ? <p className="mt-1 text-amber-700 dark:text-amber-300">{t('webhookPendingStale', { time: new Date(health.oldestPendingAt!).toLocaleString() })}</p> : null}
                        {staleProcessing ? <p className="mt-1 text-amber-700 dark:text-amber-300">{t('webhookProcessingStale', { time: new Date(health.oldestProcessingAt!).toLocaleString() })}</p> : null}
                        {health.failed > 0 ? <p className="mt-1 text-amber-700 dark:text-amber-300">{t('webhookFailedHint')}</p> : null}
                        {connection.recentWebhookFailures.length ? (
                          <ul className="mt-3 space-y-2 border-t border-border/70 pt-3">
                            {connection.recentWebhookFailures.map((event) => (
                              <li key={event.id} className="flex flex-wrap items-center justify-between gap-2">
                                <span className="text-muted-foreground">
                                  {event.eventType} · {new Date(event.receivedAt).toLocaleString()} · {t('webhookAttempts', { count: event.attempts, retries: event.manualRetryCount })}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => void retryWebhookEvent(event.id)}
                                  disabled={retryingWebhookId !== null}
                                  className="rounded-md border border-border px-2.5 py-1 font-medium text-foreground hover:bg-muted disabled:cursor-not-allowed disabled:opacity-50"
                                >
                                  {retryingWebhookId === event.id ? t('webhookRetrying') : t('webhookRetry')}
                                </button>
                              </li>
                            ))}
                          </ul>
                        ) : null}
                        {webhookRetryFailed ? <p role="alert" className="mt-2 text-destructive">{t('webhookRetryFailed')}</p> : null}
                      </div>
                    )
                  })() : null}
                </div>
              )) : (
                <p className="rounded-xl border border-dashed border-border px-4 py-3 text-sm text-muted-foreground">{t('notConnected')}</p>
              )}
            </div>
          </article>
        )
      })}

      {pendingId ? (
        <section aria-labelledby="meta-page-picker-title" className="rounded-2xl border border-primary/30 bg-primary/5 p-5">
          <h3 id="meta-page-picker-title" className="text-base font-semibold text-foreground">{t('pagePickerTitle')}</h3>
          <p className="mt-1 text-sm text-muted-foreground">{t('pagePickerDescription')}</p>
          {pendingFailed ? <p role="alert" className="mt-4 text-sm text-destructive">{t('pendingExpired')}</p> : null}
          {!pendingPages && !pendingFailed ? <p className="mt-4 text-sm text-muted-foreground">{t('loading')}</p> : null}
          {pendingPages?.length === 0 ? <p className="mt-4 text-sm text-muted-foreground">{t('noPages')}</p> : null}
          {pendingPages?.length ? (
            <fieldset className="mt-4 space-y-2">
              <legend className="sr-only">{t('pagePickerTitle')}</legend>
              {pendingPages.map((page) => (
                <label key={page.id} className="flex cursor-pointer items-start gap-3 rounded-xl border border-border bg-card p-3">
                  <input
                    type="checkbox"
                    checked={selectedPages.includes(page.id)}
                    onChange={(event) => setSelectedPages((current) => event.target.checked
                      ? [...current, page.id]
                      : current.filter((id) => id !== page.id))}
                    className="mt-1 size-4 accent-primary"
                  />
                  <span>
                    <span className="block text-sm font-medium text-foreground">{t('pageName', { name: page.name })}</span>
                    <span className="mt-0.5 block text-xs text-muted-foreground">{t('pageTasks', { tasks: page.tasks.join(', ') })}</span>
                  </span>
                </label>
              ))}
            </fieldset>
          ) : null}
          {pageSaveFailed ? <p role="alert" className="mt-3 text-sm text-destructive">{t('pageConnectFailed')}</p> : null}
          {pendingPages?.length ? (
            <button type="button" disabled={savingPages || selectedPages.length === 0} onClick={() => void connectSelectedPages()} className="mt-4 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground disabled:cursor-not-allowed disabled:opacity-50">
              {savingPages ? t('selectingPages') : t('selectPages')}
            </button>
          ) : null}
        </section>
      ) : null}
    </section>
  )
}
