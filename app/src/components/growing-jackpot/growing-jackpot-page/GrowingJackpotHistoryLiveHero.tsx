import { Box, Skeleton, Typography } from '@mui/material'
import { alpha, styled } from '@mui/material/styles'
import { useTranslation } from 'react-i18next'
import type { GrowingJackpotRecord } from '@/api/growing-jackpot'
import { growingJackpotHistoryStatusChip } from '@/components/growing-jackpot/growing-jackpot-page/growingJackpotHistoryStatusChip'
import { ChatRollSessionIdBadge } from '@/components/chat-roll/session/ChatRollSessionIdBadge'
import { OpenSessionButton } from '@/components/OpenSessionButton'
import { growingJackpotSessionRoute } from '@/lib/routes'
import {
  SessionMeta,
  StyledHeroCard,
  StyledHeroSection,
  StyledHeroTitle,
  StyledSectionLabel,
  StyledTitleLink,
  StyledTitleMain,
  StyledTitleRow,
} from '@/components/session/liveSessionStyles'
import { colors } from '@/theme/colors'

type GrowingJackpotHistoryLiveHeroProps = {
  record: GrowingJackpotRecord | null
  loading?: boolean
}

const StyledHint = styled(Typography)(({ theme }) => ({
  fontSize: '0.8125rem',
  color: theme.palette.text.secondary,
  lineHeight: 1.5,
}))

const StyledCardActions = styled(Box)(({ theme }) => ({
  display: 'flex',
  justifyContent: 'flex-end',
  marginTop: theme.spacing(0.5),
  paddingTop: theme.spacing(1.5),
  borderTop: '1px solid',
  borderColor: alpha(colors.neutral[100], 0.08),
  '& .MuiButton-root': {
    width: 'auto',
    flex: 'none',
  },
}))

export function GrowingJackpotHistoryLiveHero({
  record,
  loading = false,
}: GrowingJackpotHistoryLiveHeroProps) {
  const { t } = useTranslation()

  return (
    <StyledHeroSection>
      <Box component="h3" sx={{ margin: 0 }}>
        <StyledSectionLabel>
          {t('growingJackpot.historyLiveNowTitle')}
        </StyledSectionLabel>
      </Box>
      {loading ? (
        <Skeleton variant="rounded" height={140} />
      ) : record ? (
        <StyledHeroCard>
          <StyledTitleRow>
            <StyledTitleMain>
              <ChatRollSessionIdBadge sessionId={record.id} />
              <StyledTitleLink to={growingJackpotSessionRoute(record.id)}>
                <StyledHeroTitle>{record.title}</StyledHeroTitle>
              </StyledTitleLink>
            </StyledTitleMain>
            {growingJackpotHistoryStatusChip(record, t)}
          </StyledTitleRow>
          <SessionMeta>
            {t('growingJackpot.historyLiveKeyword', {
              keyword: record.settings.joinKeyword,
            })}
          </SessionMeta>
          <StyledHint>{t('growingJackpot.historyLiveHint')}</StyledHint>
          <StyledCardActions>
            <OpenSessionButton to={growingJackpotSessionRoute(record.id)} size="medium" />
          </StyledCardActions>
        </StyledHeroCard>
      ) : (
        <StyledHeroCard empty>
          <StyledHeroTitle>{t('growingJackpot.historyNoLiveSession')}</StyledHeroTitle>
          <StyledHint>{t('growingJackpot.historyNoLiveHint')}</StyledHint>
        </StyledHeroCard>
      )}
    </StyledHeroSection>
  )
}
