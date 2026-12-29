import { ArchiveGlyph as ArchiveIcon } from '@/components/Icons'
import { Box, Button, IconButton, Stack, Tooltip, Typography } from '@mui/material'
import { alpha, styled } from '@mui/material/styles'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import {
  isChatRollArchived,
  isChatRollReadOnly,
  type ChatRollRecord,
} from '@/api/chat-roll'
import { chatRollHistoryStatusChip } from '@/components/chat-roll/chat-roll-page/chatRollHistoryStatusChip'
import { OpenSessionButton } from '@/components/OpenSessionButton'
import { formatPrizeSpinDateTime } from '@/components/prize-spin/prize-spin-utils'
import { chatRollSessionRoute } from '@/lib/routes'
import { colors } from '@/theme/colors'
import { SessionIndex, SessionMeta } from '@/components/session/liveSessionStyles'

type ChatRollHistorySessionCardProps = {
  record: ChatRollRecord
  showArchiveAction?: boolean
  showGoLiveAction?: boolean
  goLivePending?: boolean
  goLiveDisabled?: boolean
  onArchive: (record: ChatRollRecord) => void
  onGoLive: (record: ChatRollRecord) => void
}

const StyledCard = styled(Stack)(({ theme }) => ({
  height: '100%',
  minWidth: 0,
  border: '1px solid',
  borderColor: theme.palette.divider,
  borderRadius: 16,
  padding: theme.spacing(2),
  gap: theme.spacing(1),
  backgroundColor: alpha(colors.neutral[100], 0.035),
  transition: 'border-color 150ms ease-out, background-color 150ms ease-out',
  '&:hover': {
    backgroundColor: alpha(colors.neutral[100], 0.06),
    borderColor: alpha(theme.palette.primary.main, 0.25),
  },
}))

const StyledTitleRow = styled(Stack)(({ theme }) => ({
  flexDirection: 'row',
  flexWrap: 'wrap',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: theme.spacing(1.5),
}))

const StyledTitleLink = styled(Link)(({ theme }) => ({
  flex: 1,
  minWidth: 0,
  display: 'flex',
  alignItems: 'center',
  textDecoration: 'none',
  color: 'inherit',
  borderRadius: theme.shape.borderRadius,
  '&:focus-visible': {
    outline: `2px solid ${theme.palette.primary.main}`,
    outlineOffset: 2,
  },
}))

const StyledTitleMain = styled(Box)(({ theme }) => ({
  display: 'flex',
  flex: '1 1 144px',
  minWidth: 0,
  alignItems: 'center',
  gap: theme.spacing(1),
}))

const RecordTitle = styled(Typography, {
  shouldForwardProp: (prop) => prop !== 'archived',
})<{ archived?: boolean }>(({ theme, archived }) => ({
  fontWeight: 600,
  fontSize: '0.9375rem',
  lineHeight: 1.35,
  color: archived ? theme.palette.text.secondary : theme.palette.text.primary,
  overflowWrap: 'anywhere',
}))

const RecordKeyword = styled(Typography)(({ theme }) => ({
  fontSize: '0.8125rem',
  fontWeight: 400,
  color: theme.palette.text.secondary,
}))

const StyledCardActions = styled(Box)(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: theme.spacing(1),
  marginTop: 'auto',
  paddingTop: theme.spacing(1.5),
  borderTop: '1px solid',
  borderColor: alpha(colors.neutral[100], 0.08),
  flexWrap: 'wrap',
}))

const StyledSecondaryActions = styled(Box)({
  display: 'flex',
  alignItems: 'center',
  flexShrink: 0,
})

const StyledPrimaryActions = styled(Stack)(({ theme }) => ({
  flexDirection: 'row',
  alignItems: 'center',
  justifyContent: 'flex-end',
  gap: theme.spacing(1),
  flex: 1,
  minWidth: 0,
  flexWrap: 'wrap',
  '& .MuiButton-root': {
    width: 'auto',
    flex: 'none',
  },
}))

const StyledActionIconButton = styled(IconButton)(({ theme }) => ({
  borderRadius: theme.shape.borderRadius,
  width: 32,
  height: 32,
  border: '1px solid',
  borderColor: theme.palette.divider,
  color: theme.palette.text.secondary,
  '&:hover': {
    bgcolor: alpha(theme.palette.text.primary, 0.06),
    borderColor: alpha(theme.palette.text.primary, 0.2),
    color: theme.palette.text.primary,
  },
}))

const actionIconSx = { fontSize: 16 } as const

export function ChatRollHistorySessionCard({
  record,
  showArchiveAction = true,
  showGoLiveAction = true,
  goLivePending = false,
  goLiveDisabled = false,
  onArchive,
  onGoLive,
}: ChatRollHistorySessionCardProps) {
  const { t } = useTranslation()
  const archived = isChatRollArchived(record)
  const readOnly = isChatRollReadOnly(record)
  const canGoLive =
    showGoLiveAction && !readOnly && record.status === 'off_air'
  const sessionPath = chatRollSessionRoute(record.id)
  const meta = t('chatRoll.historyCardMeta', {
    author: record.createdByName,
    created: formatPrizeSpinDateTime(record.createdAt),
  })
  const showSecondaryArchive = showArchiveAction && !archived
  const indexLabel = t('chatRoll.historyCardIndex', { index: record.id })

  return (
    <StyledCard>
      <StyledTitleRow>
        <StyledTitleMain>
          <SessionIndex aria-hidden>{indexLabel}</SessionIndex>
          <StyledTitleLink
            to={sessionPath}
            aria-label={t('chatRoll.historyListItemAria', {
              index: indexLabel,
              title: record.title,
              status: archived
                ? t('table.archived')
                : record.status === 'live'
                  ? t('common.live')
                  : t('common.inactive'),
              keyword: record.keyword,
            })}
          >
            <RecordTitle archived={archived}>{record.title}</RecordTitle>
          </StyledTitleLink>
        </StyledTitleMain>
        {chatRollHistoryStatusChip(record, t)}
      </StyledTitleRow>
      <RecordKeyword>
        {t('chatRoll.historyLiveKeywordLabel')}:{' '}
        <Box
          component="span"
          sx={{
            fontWeight: 600,
            color: 'primary.light',
            overflowWrap: 'anywhere',
            fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
          }}
        >
          {record.keyword}
        </Box>
      </RecordKeyword>
      <SessionMeta>{meta}</SessionMeta>
      <StyledCardActions>
        <StyledSecondaryActions>
          {showSecondaryArchive ? (
            <Tooltip title={t('table.archive')}>
              <span>
                <StyledActionIconButton
                  type="button"
                  aria-label={t('table.archiveAria', { title: record.title })}
                  size="small"
                  onClick={() => onArchive(record)}
                >
                  <ArchiveIcon sx={actionIconSx} aria-hidden />
                </StyledActionIconButton>
              </span>
            </Tooltip>
          ) : null}
        </StyledSecondaryActions>
        <StyledPrimaryActions>
          {canGoLive ? (
            <Button
              type="button"
              variant="text"
              color="primary"
              size="small"
              disabled={goLivePending || goLiveDisabled}
              onClick={() => onGoLive(record)}
            >
              {t('chatRoll.goLive')}
            </Button>
          ) : null}
          <OpenSessionButton
            to={sessionPath}
            variant="outlined"
            aria-label={t('table.openAria', { title: record.title })}
            fullWidth={false}
          />
        </StyledPrimaryActions>
      </StyledCardActions>
    </StyledCard>
  )
}
