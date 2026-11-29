import { NextResponse } from 'next/server'
import { getCurrentAccount, toErrorResponse } from '@wacrm/lib/auth/account'
import { decrypt } from '@wacrm/lib/whatsapp/encryption'
import { getPhoneNumberHealth, getWabaMarketingMessagesStatus } from '@wacrm/lib/whatsapp/meta-api'
import {
  parseMessagingLimit,
  parseQualityRating,
  type PhoneHealth,
} from '@wacrm/lib/whatsapp/phone-health'
import { checkRateLimit, rateLimitResponse, RATE_LIMITS } from '@wacrm/lib/rate-limit'

const CACHE_HEADERS = { 'Cache-Control': 'private, max-age=300' }

function reply(body: PhoneHealth) {
  return NextResponse.json(body, { headers: CACHE_HEADERS })
}

const EMPTY: Omit<PhoneHealth, 'state'> = {
  displayPhoneNumber: null,
  quality: 'UNKNOWN',
  limit: null,
  marketingMessages: {
    checkStatus: 'not_configured',
    onboardingStatus: null,
  },
}

export async function GET() {
  try {
    const { supabase, accountId, userId } = await getCurrentAccount()

    const limit = checkRateLimit(`whatsapp-health:${userId}`, RATE_LIMITS.whatsappHealth)
    if (!limit.success) return rateLimitResponse(limit)

    const { data: config } = await supabase
      .from('whatsapp_config')
      .select('phone_number_id, waba_id, access_token, status')
      .eq('account_id', accountId)
      .maybeSingle()

    if (!config || config.status !== 'connected' || !config.phone_number_id) {
      return reply({ state: 'disconnected', ...EMPTY })
    }

    try {
      const accessToken = decrypt(config.access_token)
      const [phoneResult, marketingResult] = await Promise.allSettled([
        getPhoneNumberHealth({ phoneNumberId: config.phone_number_id, accessToken }),
        config.waba_id
          ? getWabaMarketingMessagesStatus({ wabaId: config.waba_id, accessToken })
          : Promise.resolve(null),
      ])
      const marketingMessages = !config.waba_id
        ? EMPTY.marketingMessages
        : marketingResult.status === 'fulfilled'
          ? {
              checkStatus: 'available' as const,
              onboardingStatus: marketingResult.value?.marketing_messages_onboarding_status ?? null,
            }
          : {
              checkStatus: 'unavailable' as const,
              onboardingStatus: null,
            }

      if (marketingResult.status === 'rejected') {
        console.error('[whatsapp/health] Marketing Messages status lookup failed:', marketingResult.reason instanceof Error ? marketingResult.reason.message : marketingResult.reason)
      }
      if (phoneResult.status === 'rejected') throw phoneResult.reason
      const info = phoneResult.value
      return reply({
        state: 'connected',
        displayPhoneNumber: info.display_phone_number ?? null,
        quality: parseQualityRating(info.quality_rating),
        limit: parseMessagingLimit(info.whatsapp_business_manager_messaging_limit),
        marketingMessages,
      })
    } catch (err) {
      console.error('[whatsapp/health] lookup failed:', err instanceof Error ? err.message : err)
      return reply({ state: 'unavailable', ...EMPTY })
    }
  } catch (err) {
    return toErrorResponse(err)
  }
}
