import Box from '@mui/material/Box'
import Skeleton from '@mui/material/Skeleton'
import Typography from '@mui/material/Typography'
import { useTranslation } from 'react-i18next'
import { KickChannelNotFoundError } from '@/api/kick-channel'
import { DashboardSection } from '@/components/DashboardSection'
import { StatusAlert } from '@/components/StatusAlert'
import { useKickChannel } from '@/queries/use-kick-channel'

export function KickChannelStatsSection({ accountId }: { accountId: number }) {
  const { t, i18n } = useTranslation()
  const numbers = new Intl.NumberFormat(i18n.language)
  const format = (value: number | null) => value == null ? '—' : numbers.format(value)
  const { data: channel, isLoading: loading, error } = useKickChannel(accountId)

  const notFound = error instanceof KickChannelNotFoundError
  const fetchError =
    error && !notFound
      ? error instanceof Error
        ? error.message
        : t('errors.api.loadKickChannel')
      : null

  const viewerSubtext = channel?.isLive
    ? [channel.categoryName, channel.isMature ? t('dashboard.matureBadge') : null]
        .filter(Boolean)
        .join(' · ') || t('dashboard.watchingNow')
    : null

  return (
    <DashboardSection
      title={t('dashboard.kickStatsTitle')}
      variant="panel"
      headerInPanel
    >
      {fetchError ? (
        <StatusAlert tone="error">{fetchError}</StatusAlert>
      ) : null}

      {notFound && !fetchError ? (
        <Typography variant="body2" color="textSecondary" sx={{ mb: 2 }}>
          {t('dashboard.kickNotConnected')}
        </Typography>
      ) : null}

      {loading ? <Skeleton height={88} /> : null}
      {channel ? (
        <Box sx={{ fontVariantNumeric: 'tabular-nums' }}>
          <Box sx={{ display: 'flex', alignItems: 'baseline', flexWrap: 'wrap', columnGap: 1.5 }}>
            <Typography color={channel.isLive ? 'primary' : 'textSecondary'} sx={{ fontSize: 36, fontWeight: 600, lineHeight: 1.2 }}>
              {channel.isLive ? format(channel.viewerCount) : '—'}
            </Typography>
            <Typography variant="body2">{t('dashboard.viewers')}</Typography>
            <Typography variant="caption" color="textSecondary">{viewerSubtext}</Typography>
          </Box>
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2, mt: 2, pt: 2, borderTop: 1, borderColor: 'divider' }}>
            <Box sx={{ flex: '1 1 96px' }}>
              <Typography variant="h6">{format(channel.activeSubscribersCount)}</Typography>
              <Typography variant="body2" color="textSecondary">{t('dashboard.subscribers')}</Typography>
            </Box>
            <Box sx={{ flex: '1 1 120px' }}>
              <Typography variant="h6">{format(channel.activeGiftedSubscribersCount)}</Typography>
              <Typography variant="body2" color="textSecondary">
                {t('dashboard.giftedSubs')}
              </Typography>
            </Box>
          </Box>
        </Box>
      ) : null}
    </DashboardSection>
  )
}
