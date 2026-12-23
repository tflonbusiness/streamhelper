import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import { useTranslation } from 'react-i18next'
import { kickLoginUrl } from '@/api/auth'

type KickLoginButtonProps = {
  className?: string
  surface?: 'streamer' | 'service'
}

export function KickLoginButton({ className, surface = 'streamer' }: KickLoginButtonProps) {
  const { t } = useTranslation()

  return (
    <Button
      component="a"
      href={kickLoginUrl(surface)}
      className={className}
      size="large"
      fullWidth
      sx={{
        minHeight: 48,
        gap: 1,
        borderRadius: 1,
        bgcolor: '#94CB87',
        color: '#101113',
        fontSize: '1rem',
        fontWeight: 600,
        transition: 'background-color 150ms ease-out, transform 150ms ease-out',
        '&:hover': { bgcolor: '#A3D696' },
        '&:active': {
          transform: 'translateY(1px)',
        },
        '&:focus-visible': {
          outline: '2px solid #94CB87',
          outlineOffset: 3,
        },
      }}
    >
      <Box
        component="img"
        src="/kick-logo-24.png"
        alt=""
        aria-hidden
        sx={{ width: 16, height: 20, flexShrink: 0 }}
      />
      <span>{t('common.signInWithKick')}</span>
    </Button>
  )
}
