import { Box, Skeleton, Typography } from '@mui/material'
import { alpha, styled } from '@mui/material/styles'
import { useTranslation } from 'react-i18next'
import type { ChatRollRecord } from '@/api/chat-roll'
import { chatRollHistoryStatusChip } from '@/components/chat-roll/chat-roll-page/chatRollHistoryStatusChip'
import {
  StatusToneChip,
  statusBadgeColors,
} from '@/components/StatusToneChip'
import { ChatRollSessionIdBadge } from '@/components/chat-roll/session/ChatRollSessionIdBadge'
import { OpenSessionButton } from '@/components/OpenSessionButton'
import { StyledSessionBadgeGroup } from '@/components/prize-spin/session/prizeSpinSessionStyles'
import { formatPrizeSpinDateTime } from '@/components/prize-spin/prize-spin-utils'
import { chatRollSessionRoute } from '@/lib/routes'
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

type ChatRollHistoryLiveHeroProps = {
  record: ChatRollRecord | null
  loading?: boolean
}

const StyledKeywordRow = styled(Box)(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  flexWrap: 'wrap',
  gap: theme.spacing(1),
}))

const StyledKeywordLabel = styled(Typography)(({ theme }) => ({
  fontSize: '0.8125rem',
  fontWeight: 500,
  color: theme.palette.text.secondary,
}))

const StyledKeywordValue = styled('span')(({ theme }) => ({
  display: 'inline-block',
  maxWidth: '100%',
  overflow: 'hidden',
  textOverflow: 'ellipsis',
  whiteSpace: 'nowrap',
  fontSize: '0.9375rem',
  fontWeight: 600,
  lineHeight: 1.35,
  fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
  color: theme.palette.primary.light,
  padding: theme.spacing(0.375, 1),
  borderRadius: theme.shape.borderRadius,
  backgroundColor: alpha(theme.palette.primary.main, 0.12),
}))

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

export function ChatRollHistoryLiveHero({
  record,
  loading = false,
}: ChatRollHistoryLiveHeroProps) {
  const { t } = useTranslation()

  return (
    <StyledHeroSection>
      <Box component="h3" sx={{ margin: 0 }}>
        <StyledSectionLabel>{t('chatRoll.historyLiveNowTitle')}</StyledSectionLabel>
      </Box>
      {loading ? (
        <Skeleton variant="rounded" height={160} />
      ) : record ? (
        <StyledHeroCard>
          <StyledTitleRow>
            <StyledTitleMain>
              <ChatRollSessionIdBadge sessionId={record.id} aria-hidden />
              <StyledTitleLink
                to={chatRollSessionRoute(record.id)}
                aria-label={t('table.openAria', { title: record.title })}
              >
                <StyledHeroTitle>{record.title}</StyledHeroTitle>
              </StyledTitleLink>
            </StyledTitleMain>
            <StyledSessionBadgeGroup>
              {chatRollHistoryStatusChip(record, t)}
              {record.isAcceptingParticipants ? (
                <StatusToneChip
                  label={t('chatRoll.entriesOpen')}
                  color={statusBadgeColors.open}
                />
              ) : (
                <StatusToneChip
                  label={t('chatRoll.entriesPaused')}
                  color={statusBadgeColors.paused}
                />
              )}
            </StyledSessionBadgeGroup>
          </StyledTitleRow>
          <StyledKeywordRow>
            <StyledKeywordLabel>
              {t('chatRoll.historyLiveKeywordLabel')}
            </StyledKeywordLabel>
            <StyledKeywordValue title={record.keyword}>
              {record.keyword}
            </StyledKeywordValue>
          </StyledKeywordRow>
          <SessionMeta>
            {t('chatRoll.historyCardMeta', {
              author: record.createdByName,
              created: formatPrizeSpinDateTime(record.createdAt),
            })}
          </SessionMeta>
          <StyledCardActions>
            <OpenSessionButton
              to={chatRollSessionRoute(record.id)}
              variant="contained"
              size="medium"
              fullWidth={false}
              aria-label={t('table.openAria', { title: record.title })}
            />
          </StyledCardActions>
        </StyledHeroCard>
      ) : (
        <StyledHeroCard empty>
          <StyledHeroTitle>{t('chatRoll.historyNoLiveSession')}</StyledHeroTitle>
          <StyledHint>{t('chatRoll.historyNoLiveHint')}</StyledHint>
        </StyledHeroCard>
      )}
    </StyledHeroSection>
  )
}
