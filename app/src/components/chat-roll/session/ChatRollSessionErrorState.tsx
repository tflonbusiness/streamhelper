import { Button, Stack, Typography } from '@mui/material'
import { styled } from '@mui/material/styles'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { ModulePageHeader } from '@/components/ModulePageHeader'
import { ModulePageShell } from '@/components/ModulePageShell'
import { CHAT_ROLL_ROUTE } from '@/lib/routes'

const ErrorStack = styled(Stack)(({ theme }) => ({
  gap: theme.spacing(2),
  alignItems: 'flex-start',
}))

type ChatRollSessionErrorStateProps = {
  message: string
  retry?: () => void
}

export const ChatRollSessionErrorState = ({
  message,
  retry,
}: ChatRollSessionErrorStateProps) => {
  const { t } = useTranslation()

  return (
    <ModulePageShell moduleId="chat-roll">
      <ModulePageHeader
        moduleId="chat-roll"
        title={t('chatRoll.title')}
        description={t('chatRoll.sessionDescription')}
      />
      <ErrorStack
        className="cr-workspace"
        sx={{
          borderRadius: '24px',
          background: 'var(--surface)',
          border: '1px solid var(--line)',
          p: 3,
        }}
      >
        <Typography variant="body1" color="textSecondary">
          {message}
        </Typography>
        {retry && (
          <Button variant="contained" onClick={retry}>
            {t('chatRoll.retryLoading')}
          </Button>
        )}
        <Button component={Link} to={CHAT_ROLL_ROUTE} variant="outlined">
          {t('common.backToSessions')}
        </Button>
      </ErrorStack>
    </ModulePageShell>
  )
}
