import { DashboardLiveSessions } from '@/components/DashboardLiveSessions'
import Box from '@mui/material/Box'
import Stack from '@mui/material/Stack'
import { useTranslation } from 'react-i18next'
import { DashboardModuleQuickAccess } from '@/components/DashboardModuleQuickAccess'
import { DashboardSubscriptionBanner } from '@/components/DashboardSubscriptionBanner'
import { DashboardWelcomeBanner } from '@/components/DashboardWelcomeBanner'
import { accountHasSubscriptionAccess } from '@/lib/account-subscription'
import { KickChannelStatsSection } from '@/components/KickChannelStatsSection'
import { PageHeader } from '@/components/PageHeader'
import { useAuth } from '@/context/AuthContext'
import { MODULE_PAGE_SECTION_SPACING } from '@/lib/module-page-layout'

export function DashboardHomePage() {
  const { t } = useTranslation()
  const { user } = useAuth()
  const hasAccount = Boolean(user?.accountId)
  const hasSubscriptionAccess = accountHasSubscriptionAccess(user)
  const subscriptionInactive = hasAccount && !hasSubscriptionAccess

  return (
    <Stack spacing={MODULE_PAGE_SECTION_SPACING} sx={{ pb: 2 }}>
      <PageHeader
        title={t('dashboard.title')}
        description={
          subscriptionInactive
            ? t('dashboard.descriptionExpired')
            : t('dashboard.description')
        }
      />

      {hasAccount ? <DashboardSubscriptionBanner user={user} /> : null}

      {hasSubscriptionAccess && user?.accountId ? (
        <DashboardLiveSessions accountId={user.accountId} />
      ) : null}
      {hasSubscriptionAccess ? <DashboardModuleQuickAccess /> : null}
      {hasAccount && user?.accountId ? (
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: {
              xs: '1fr',
              md: 'minmax(0, 1.5fr) minmax(300px, 1fr)',
            },
            gap: 2,
            alignItems: 'stretch',
          }}
        >
          <DashboardWelcomeBanner user={user} />
          <KickChannelStatsSection accountId={user.accountId} />
        </Box>
      ) : null}
    </Stack>
  )
}
