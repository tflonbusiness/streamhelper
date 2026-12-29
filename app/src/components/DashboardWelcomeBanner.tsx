import { ExternalGlyph as OpenInNewIcon } from '@/components/Icons'
import Box from '@mui/material/Box'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Link from '@mui/material/Link'
import Skeleton from '@mui/material/Skeleton'
import Typography from '@mui/material/Typography'

import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { KickChannelNotFoundError } from '@/api/kick-channel'
import { DashboardTariffCard } from '@/components/DashboardTariffCard'
import type { AuthUser } from '@/api/auth'
import { useKickChannel } from '@/queries/use-kick-channel'
import { LiveStatusChip } from '@/components/LiveStatusChip'
import { MutedStatusChip } from '@/components/StatusToneChip'
import { cardSx } from '@/theme/colors'

type DashboardWelcomeBannerProps = {
  user: AuthUser
}

function channelDisplayName(accountName?: string, slug?: string | null) {
  const name = accountName?.trim()
  if (name) {
    return name
  }
  if (slug?.trim()) {
    return slug.trim()
  }
  return null
}

function MetaColumn({ label, children }: { label: string; children: ReactNode }) {
  return (
    <Box sx={{ minWidth: 0, maxWidth: '100%' }}>
      <Typography component="div" variant="caption" color="textSecondary" sx={{ mb: 0.5 }}>
        {label}
      </Typography>
      {children}
    </Box>
  )
}

export function DashboardWelcomeBanner({ user }: DashboardWelcomeBannerProps) {
  const { t } = useTranslation()
  const accountId = user.accountId!
  const accountName = user.accountName
  const role = user.role
  const { data: channel, isLoading: loading, error } = useKickChannel(accountId)

  const slug = channel?.slug ?? null
  const fetchError =
    error !== undefined && error !== null && !(error instanceof KickChannelNotFoundError)

  const channelName =
    channelDisplayName(accountName, slug) || t('dashboard.teamFallback')
  const roleLabel =
    role === 'owner' ? t('auth.owner') : t('team.roleModerator')

  return (
    <Card sx={{ ...cardSx, height: '100%' }}>
      <CardContent sx={{ p: { xs: 2, sm: 2.5 } }}>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          <Box sx={{ minWidth: 0 }}>
              <Typography variant="caption" color="textSecondary" sx={{ fontWeight: 500 }}>
                {t('dashboard.channel')}
              </Typography>
              {loading ? (
                <Skeleton width="min(100%, 280px)" height={36} sx={{ mt: 0.75 }} />
              ) : (
                <>
                  <Box
                    sx={{
                      mt: 0.5,
                      display: 'flex',
                      flexWrap: 'wrap',
                      alignItems: 'center',
                      gap: 1,
                    }}
                  >
                    <Typography
                      variant="h4"
                      component="p"
                      sx={{
                        fontWeight: 600,
                        letterSpacing: '-0.03em',
                        lineHeight: 1.12,
                        wordBreak: 'break-word',
                      }}
                    >
                      {channelName}
                    </Typography>
                    {channel?.isLive ? (
                      <LiveStatusChip />
                    ) : channel ? (
                      <MutedStatusChip label={t('common.offline')} />
                    ) : null}
                  </Box>
                  {channel?.streamTitle && channel.isLive ? (
                    <Typography
                      variant="body2"
                      color="textSecondary"
                      sx={{
                        mt: 0.75,
                        lineHeight: 1.45,
                        display: '-webkit-box',
                        WebkitLineClamp: 1,
                        WebkitBoxOrient: 'vertical',
                        overflow: 'hidden',
                      }}
                    >
                      {channel.streamTitle}
                    </Typography>
                  ) : null}
                </>
              )}
          </Box>

          <Box
            sx={{
              display: 'flex',
              flexWrap: 'wrap',
              columnGap: 4,
              rowGap: 1.5,
              borderTop: 1,
              borderColor: 'divider',
              pt: 2,
            }}
          >
            <MetaColumn label={t('dashboard.planTitle')}>
              <DashboardTariffCard user={user} />
            </MetaColumn>
            <MetaColumn label={t('dashboard.role')}>
              <Typography variant="body2">{roleLabel}</Typography>
            </MetaColumn>
            <MetaColumn label={t('common.link')}>
              {loading ? (
                <Skeleton width="min(100%, 200px)" height={20} />
              ) : slug ? (
                <Link
                  href={`https://kick.com/${slug}`}
                  target="_blank"
                  rel="noreferrer"
                  underline="hover"
                  color="primary.light"
                  sx={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 0.5,
                    maxWidth: '100%',
                    fontSize: '0.875rem',
                    fontWeight: 500,
                    lineHeight: 1.4,
                  }}
                >
                  <Typography component="span" variant="body2" sx={{ fontWeight: 500 }} noWrap>
                    kick.com/{slug}
                  </Typography>
                  <OpenInNewIcon sx={{ fontSize: 15, flexShrink: 0, opacity: 0.7 }} aria-hidden />
                </Link>
              ) : (
                <Typography variant="body2" color="textSecondary" sx={{ lineHeight: 1.45 }}>
                  {fetchError
                    ? t('dashboard.couldNotLoadChannel')
                    : t('dashboard.kickNotConnected')}
                </Typography>
              )}
            </MetaColumn>
          </Box>
        </Box>
      </CardContent>
    </Card>
  )
}
