import AddIcon from '@mui/icons-material/Add'
import LayersOutlinedIcon from '@mui/icons-material/LayersOutlined'
import { Button, Card, Stack } from '@mui/material'
import { useTranslation } from 'react-i18next'
import { SectionHeader } from '@/components/SectionHeader'

type SessionHistoryPanelProps = {
  children: React.ReactNode
  hasLiveSession: boolean
  createDisabled: boolean
  onCreate: () => void
}

export function SessionHistoryPanel({
  children,
  hasLiveSession,
  createDisabled,
  onCreate,
}: SessionHistoryPanelProps) {
  const { t } = useTranslation()

  return (
    <Card sx={{ p: { xs: 2, sm: 3 } }}>
      <SectionHeader
        title={t('common.sessionsTitle')}
        description={t('common.sessionsSectionDescription')}
        icon={LayersOutlinedIcon}
        showDivider={false}
        action={
          <Button
            type="button"
            variant={hasLiveSession ? 'outlined' : 'contained'}
            startIcon={<AddIcon fontSize="small" aria-hidden />}
            onClick={onCreate}
            disabled={createDisabled}
            sx={{ width: { xs: '100%', sm: 'auto' } }}
          >
            {t('common.newSession')}
          </Button>
        }
      />
      <Stack sx={{ gap: 2.5 }}>{children}</Stack>
    </Card>
  )
}
