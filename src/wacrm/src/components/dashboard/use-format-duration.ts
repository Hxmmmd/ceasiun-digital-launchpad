'use client'

import { useCallback } from 'react'
import { getEnglish } from '@wacrm/lib/i18n/translate'
import { splitDuration } from '@wacrm/lib/dashboard/overview'

export function useFormatDuration() {
  const t = getEnglish('Dashboard.overview.duration')
  return useCallback(
    (minutes: number) => {
      const { unit, value, remainder } = splitDuration(minutes)
      if (unit === 'seconds') return t('seconds', { value })
      if (unit === 'minutes') return t('minutes', { value })
      if (unit === 'hours') return remainder ? t('hours', { value, remainder }) : t('hoursOnly', { value })
      return remainder ? t('days', { value, remainder }) : t('daysOnly', { value })
    },
    [t],
  )
}
