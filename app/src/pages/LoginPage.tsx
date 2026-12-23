import Box from '@mui/material/Box'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import GroupIcon from '@mui/icons-material/Group'
import LayersIcon from '@mui/icons-material/Layers'
import SportsEsportsIcon from '@mui/icons-material/SportsEsports'
import { useTranslation } from 'react-i18next'
import { useSearchParams } from 'react-router-dom'
import { AppLogo } from '@/components/AppLogo'
import { AppBrandName, appBrandNamePlain } from '@/components/AppBrandName'
import { loginCardSx, loginFeatureListSx } from '@/components/login/loginPageStyles'
import { KickLoginButton } from '@/components/KickLoginButton'
import { LanguageSwitcher } from '@/components/LanguageSwitcher'
import { PageShell } from '@/components/PageShell'
import { StatusAlert } from '@/components/StatusAlert'

export function LoginPage() {
  const { t } = useTranslation()
  const [searchParams] = useSearchParams()
  const joinError = searchParams.get('join_error')
  const authError = searchParams.get('auth_error')

  const features = [
    {
      icon: SportsEsportsIcon,
      title: t('auth.featureChatGames'),
      description: t('auth.featureChatGamesDesc'),
    },
    {
      icon: GroupIcon,
      title: t('auth.featureTeamAccess'),
      description: t('auth.featureTeamAccessDesc'),
    },
    {
      icon: LayersIcon,
      title: t('auth.featureObsOverlays'),
      description: t('auth.featureObsOverlaysDesc'),
    },
  ]

  return (
    <PageShell>
      <Stack spacing={3} sx={loginCardSx}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <AppLogo alt={appBrandNamePlain(t)} size="sidebar" />
          <Box sx={{ width: 120 }}>
            <LanguageSwitcher compact />
          </Box>
        </Box>
        <Stack spacing={1}>
          <AppBrandName size="lg" component="h1" />
          <Typography variant="body2" color="textSecondary">{t('auth.tagline')}</Typography>
        </Stack>
        {joinError ? <StatusAlert tone="error">{t('auth.joinLinkInvalid')}</StatusAlert> : null}
        {authError ? (
          <StatusAlert tone="error">
            {authError === 'state' ? t('auth.signInStateExpired') : t('auth.signInFailed')}
          </StatusAlert>
        ) : null}
        <KickLoginButton />
        <Stack spacing={2} sx={loginFeatureListSx}>
          {features.map(({ title, description, icon: Icon }) => (
            <Stack key={title} direction="row" spacing={1.5}>
              <Icon sx={{ fontSize: 18, mt: 0.25, color: 'text.secondary' }} aria-hidden />
              <Box>
                <Typography variant="body2" sx={{ fontWeight: 500 }}>{title}</Typography>
                <Typography variant="body2" color="textSecondary">{description}</Typography>
              </Box>
            </Stack>
          ))}
        </Stack>
      </Stack>
    </PageShell>
  )
}
