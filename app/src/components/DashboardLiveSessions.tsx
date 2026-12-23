import { useQuery } from '@tanstack/react-query'
import { Box, Button, Stack, Typography } from '@mui/material'
import ArrowForwardRounded from '@mui/icons-material/ArrowForwardRounded'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { DashboardSection } from '@/components/DashboardSection'
import { MODULE_CATALOG, moduleNameKey } from '@/lib/modules'
import { colors } from '@/theme/colors'

type LiveSession = { id: string; module: string; title: string }

export function DashboardLiveSessions({ accountId }: { accountId: number }) {
  const { t } = useTranslation()
  const { data } = useQuery({
    queryKey: ['live-sessions', accountId],
    queryFn: async (): Promise<LiveSession[]> => {
      const result = await fetch(`/accounts/${accountId}/live-sessions`, {
        credentials: 'include',
      })
      if (!result.ok) throw new Error('Failed to load sessions')
      return result.json()
    },
    refetchInterval: 15000,
    retry: false,
  })
  if (!data?.length) return null
  return (
    <DashboardSection title={t('dashboard.liveSessions')}>
      <Box
        sx={{
          display: 'grid',
          gap: 1.5,
          gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 280px), 1fr))',
        }}
      >
        {data.map((session) => {
          const module = MODULE_CATALOG.find((entry) => entry.id === session.module)
          if (!module?.widgetRoute) return null
          return (
            <Button
              component={Link}
              to={`${module.widgetRoute}/${session.id}`}
              key={session.module}
              endIcon={<ArrowForwardRounded />}
              sx={{
                p: 2,
                minWidth: 0,
                bgcolor: 'background.paper',
                color: 'text.primary',
                justifyContent: 'space-between',
                textAlign: 'left',
                border: 1,
                borderColor: 'divider',
                borderRadius: '16px',
              }}
            >
              <Stack component="span" sx={{ minWidth: 0 }}>
                <Typography
                  component="span"
                  variant="caption"
                  sx={{ color: colors.live[500] }}
                >
                  {t(moduleNameKey(session.module))}
                </Typography>
                <Typography component="span" variant="subtitle1" noWrap>
                  {session.title}
                </Typography>
              </Stack>
            </Button>
          )
        })}
      </Box>
    </DashboardSection>
  )
}
