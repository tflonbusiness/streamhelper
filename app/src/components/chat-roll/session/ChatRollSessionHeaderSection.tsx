import {
  RollGlyph,
  MoreGlyph as MoreHorizRounded,
  ArchiveGlyph as ArchiveIcon,
  EditGlyph as EditIcon,
} from '@/components/Icons'
import {
  Box,
  Button,
  IconButton,
  ListItemIcon,
  Menu,
  MenuItem,
  Stack,
  Tooltip,
} from '@mui/material'
import { useState, type ReactNode } from 'react'
import { RollKeyword } from '@/components/chat-roll/chatRollPageStyles'

import { useTranslation } from 'react-i18next'
import type { ChatRollRecord } from '@/api/chat-roll'
import { isChatRollReadOnly } from '@/api/chat-roll'
import {
  StyledCompactSessionCardContent,
  StyledSessionBadgeGroup,
  StyledSessionCard,
  StyledSessionHeaderTitle,
  StyledSessionHeaderTitleRow,
} from '@/components/prize-spin/session/prizeSpinSessionStyles'
import { SessionCardInlineNotice } from '@/components/session/SessionCardInlineNotice'
import { ChatRollLiveStatusChip } from '@/components/chat-roll/ChatRollLiveStatusChip'
import { ChatRollSessionIdBadge } from '@/components/chat-roll/session/ChatRollSessionIdBadge'
import {
  MutedStatusChip,
  StatusToneChip,
  statusBadgeColors,
} from '@/components/StatusToneChip'

type ChatRollSessionHeaderSectionProps = {
  record: ChatRollRecord
  onOpenArchiveDialog: () => void
  onOpenEditDialog: () => void
  onGoLive?: () => void
  liveActionPending?: boolean
  goLiveDisabled?: boolean
  primaryActions?: ReactNode
  centerAction?: ReactNode
}

const ReadOnlyAlert = SessionCardInlineNotice

export const ChatRollSessionHeaderSection = (props: ChatRollSessionHeaderSectionProps) => {
  const { t } = useTranslation()
  const [actionsAnchor, setActionsAnchor] = useState<HTMLElement | null>(null)
  const readOnly = isChatRollReadOnly(props.record)

  return (
    <StyledSessionCard className="cr-bar" elevation={0}>
      <StyledCompactSessionCardContent>
        <div className="cr-header">
          <div className="cr-title">
            <Stack direction="row" sx={{ alignItems: 'flex-start', gap: 1 }}>
              <StyledSessionHeaderTitleRow sx={{ gap: 1 }}>
                <Box
                  sx={{ display: { xs: 'none', sm: 'flex' }, alignItems: 'center', gap: 1 }}
                >
                  <RollGlyph
                    size={28}
                    weight="duotone"
                    sx={{ color: 'var(--cyan, #51cfff)' }}
                  />
                  <ChatRollSessionIdBadge sessionId={props.record.id} />
                </Box>
                <StyledSessionHeaderTitle
                  variant="h6"
                  noWrap
                  title={props.record.title}
                  sx={{ fontSize: { xs: 17, sm: 20 } }}
                >
                  {props.record.title}
                </StyledSessionHeaderTitle>
                {readOnly && (
                  <RollKeyword title={t('chatRoll.keywordLabel')}>
                    {props.record.keyword}
                  </RollKeyword>
                )}
              </StyledSessionHeaderTitleRow>
              {!readOnly && (
                <>
                  <Tooltip title={t('common.actions')}>
                    <IconButton
                      aria-label={t('common.actions')}
                      aria-haspopup="menu"
                      aria-expanded={Boolean(actionsAnchor)}
                      size="small"
                      sx={{ color: 'text.secondary' }}
                      onClick={(event) => setActionsAnchor(event.currentTarget)}
                    >
                      <MoreHorizRounded />
                    </IconButton>
                  </Tooltip>
                  <Menu
                    transitionDuration={180}
                    slotProps={{ paper: { className: 'cr-menu' } }}
                    anchorEl={actionsAnchor}
                    open={Boolean(actionsAnchor)}
                    onClose={() => setActionsAnchor(null)}
                  >
                    <MenuItem
                      onClick={() => {
                        setActionsAnchor(null)
                        props.onOpenEditDialog()
                      }}
                    >
                      <ListItemIcon>
                        <EditIcon fontSize="small" />
                      </ListItemIcon>
                      {t('common.edit')}
                    </MenuItem>
                    <MenuItem
                      onClick={() => {
                        setActionsAnchor(null)
                        props.onOpenArchiveDialog()
                      }}
                    >
                      <ListItemIcon>
                        <ArchiveIcon fontSize="small" />
                      </ListItemIcon>
                      {t('common.archive')}
                    </MenuItem>
                  </Menu>
                </>
              )}
            </Stack>
            {(readOnly || props.record.status === 'live') && (
              <StyledSessionBadgeGroup sx={{ mt: 1, flexWrap: 'wrap' }}>
                {readOnly ? <MutedStatusChip label={t('common.archived')} /> : null}
                {!readOnly && props.record.status === 'live' ? (
                  <ChatRollLiveStatusChip />
                ) : null}
                {!readOnly &&
                props.record.status === 'live' &&
                props.record.isAcceptingParticipants ? (
                  <StatusToneChip
                    label={t('chatRoll.entriesOpen')}
                    color={statusBadgeColors.open}
                  />
                ) : null}
                {!readOnly &&
                props.record.status === 'live' &&
                !props.record.isAcceptingParticipants ? (
                  <StatusToneChip
                    label={t('chatRoll.entriesPaused')}
                    color={statusBadgeColors.paused}
                  />
                ) : null}
              </StyledSessionBadgeGroup>
            )}
          </div>
          {props.centerAction ? <div className="cr-command">{props.centerAction}</div> : null}
          <div className="cr-actions">
            {props.primaryActions}
            {!readOnly && props.record.status === 'off_air' ? (
              <Button
                type="button"
                variant="contained"
                size="small"
                color="primary"
                disabled={props.liveActionPending || props.goLiveDisabled}
                onClick={props.onGoLive}
              >
                {t('chatRoll.goLive')}
              </Button>
            ) : null}
          </div>
        </div>
        {readOnly ? (
          <ReadOnlyAlert>{t('chatRoll.sessionArchivedViewOnly')}</ReadOnlyAlert>
        ) : null}
      </StyledCompactSessionCardContent>
    </StyledSessionCard>
  )
}
