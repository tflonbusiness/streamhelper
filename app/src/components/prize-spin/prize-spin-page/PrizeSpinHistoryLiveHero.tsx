import { Box, Skeleton, Typography } from '@mui/material'
import { alpha, styled } from '@mui/material/styles'
import { useTranslation } from 'react-i18next'
import { type PrizeSpinRecord } from '@/api/prize-spin'
import { prizeSpinHistoryStatusChip } from '@/components/prize-spin/prize-spin-page/prizeSpinHistoryStatusChip'
import { formatPrizeSpinLiveSessionHint } from '@/components/prize-spin/prize-spin-page/prize-spin-page-utils'
import { formatPrizeSpinDateTime } from '@/components/prize-spin/prize-spin-utils'
import { ChatRollSessionIdBadge } from '@/components/chat-roll/session/ChatRollSessionIdBadge'
import { OpenSessionButton } from '@/components/OpenSessionButton'
import { prizeSpinSessionRoute } from '@/lib/routes'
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

type PrizeSpinHistoryLiveHeroProps = {
  record: PrizeSpinRecord | null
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

export function PrizeSpinHistoryLiveHero({
  record,
  loading = false,
}: PrizeSpinHistoryLiveHeroProps) {
  const { t } = useTranslation()

  return (
    <StyledHeroSection>
      <Box component="h3" sx={{ margin: 0 }}>
        <StyledSectionLabel>{t('prizeSpin.historyLiveNowTitle')}</StyledSectionLabel>
      </Box>
      {loading ? (
        <Skeleton variant="rounded" height={140} />
      ) : record ? (
        <StyledHeroCard>
          <StyledTitleRow>
            <StyledTitleMain>
              <ChatRollSessionIdBadge sessionId={record.id} aria-hidden />
              <StyledTitleLink
                to={prizeSpinSessionRoute(record.id)}
                aria-label={t('table.openAria', { title: record.title })}
              >
                <StyledHeroTitle>{record.title}</StyledHeroTitle>
              </StyledTitleLink>
            </StyledTitleMain>
            {prizeSpinHistoryStatusChip(record, t)}
          </StyledTitleRow>
          <SessionMeta>
            {t('prizeSpin.historyCardMeta', {
              author: record.createdByName,
              created: formatPrizeSpinDateTime(record.createdAt),
            })}
          </SessionMeta>
          <StyledHint>{formatPrizeSpinLiveSessionHint(t)}</StyledHint>
          <StyledCardActions>
            <OpenSessionButton
              to={prizeSpinSessionRoute(record.id)}
              variant="contained"
              size="medium"
              fullWidth={false}
              aria-label={t('table.openAria', { title: record.title })}
            />
          </StyledCardActions>
        </StyledHeroCard>
      ) : (
        <StyledHeroCard empty>
          <StyledHeroTitle>{t('prizeSpin.historyNoLiveSession')}</StyledHeroTitle>
          <StyledHint>{t('prizeSpin.historyNoLiveHint')}</StyledHint>
        </StyledHeroCard>
      )}
    </StyledHeroSection>
  )
}
