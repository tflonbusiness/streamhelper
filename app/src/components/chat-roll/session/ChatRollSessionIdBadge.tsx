import { SessionIndex } from '@/components/session/liveSessionStyles'
import { useTranslation } from 'react-i18next'

type ChatRollSessionIdBadgeProps = {
  sessionId: number
  'aria-hidden'?: boolean
}

export function ChatRollSessionIdBadge({
  sessionId,
  'aria-hidden': ariaHidden,
}: ChatRollSessionIdBadgeProps) {
  const { t } = useTranslation()
  const label = t('chatRoll.historyCardIndex', { index: sessionId })

  return (
    <SessionIndex aria-hidden={ariaHidden} aria-label={ariaHidden ? undefined : label}>
      {label}
    </SessionIndex>
  )
}
