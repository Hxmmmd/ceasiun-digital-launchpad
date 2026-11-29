import { supabaseAdmin } from './admin-client'

/** Create one persistent in-app alert for each open follow-up that is due. */
export async function notifyDueContactFollowUps(now = new Date()) {
  const db = supabaseAdmin()
  const { data: followUps, error: fetchError } = await db
    .from('contact_follow_ups')
    .select('id, account_id, contact_id, conversation_id, assigned_to, title')
    .eq('status', 'open')
    .lte('due_at', now.toISOString())
    .order('due_at', { ascending: true })
    .limit(100)

  if (fetchError) {
    console.error('[follow-ups] due reminder lookup failed:', fetchError.message)
    return { processed: 0, error: 'Follow-up reminders could not be loaded.' }
  }

  let processed = 0
  for (const followUp of followUps ?? []) {
    const { error } = await db
      .from('notifications')
      .upsert({
        account_id: followUp.account_id,
        user_id: followUp.assigned_to,
        type: 'automation_alert',
        conversation_id: followUp.conversation_id,
        contact_id: followUp.contact_id,
        actor_user_id: null,
        title: 'Follow-up due',
        body: followUp.title,
        automation_key: `follow-up:${followUp.id}`,
      }, { onConflict: 'account_id,automation_key', ignoreDuplicates: true })
    if (error) {
      console.error('[follow-ups] due reminder insert failed:', followUp.id, error.message)
      return { processed, error: 'One or more due follow-up alerts could not be created.' }
    }
    processed += 1
  }

  return { processed, error: null }
}
