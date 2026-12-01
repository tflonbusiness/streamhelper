import {
  Button,
  Divider,
  Grid,
  IconButton,
  Stack,
  Tooltip,
  Typography,
} from '@mui/material'
import type { Theme } from '@mui/material/styles'
import { styled, useTheme } from '@mui/material/styles'
import { useTranslation } from 'react-i18next'
import DeleteIcon from '@mui/icons-material/Delete'
import ContentCopyIcon from '@mui/icons-material/ContentCopy'
import PauseIcon from '@mui/icons-material/Pause'
import PlayArrowIcon from '@mui/icons-material/PlayArrow'
import EmojiEventsIcon from '@mui/icons-material/EmojiEvents'
import GroupIcon from '@mui/icons-material/Group'
import ReplayIcon from '@mui/icons-material/Replay'
import { Fragment, type ReactNode, useEffect, useMemo, useRef, useState } from 'react'
import { useBlocker, useParams } from 'react-router-dom'
import type {
  ChatRollParticipant,
  ChatRollRecord,
  ChatRollWin,
} from '@/api/chat-roll'
import { isChatRollReadOnly } from '@/api/chat-roll'
import type { IconTileVariant, TileIcon } from '@/components/IconTile'
import { formatChatRollLiveSessionHint } from '@/components/chat-roll/chat-roll-page/chat-roll-page-utils'
import {
  CoefficientChip,
  EmptyListText,
  WorkspaceListCard,
  WorkspaceListCardContent,
  WorkspaceSectionHeader,
  WorkspaceSectionScrollBody,
  ListRowMeta,
  ListRowMetaTooltipWrap,
  ListRowName,
  ListRowNameTooltipWrap,
  ListRowPrimaryStack,
  ListRowStack,
  ListRowsStack,
  ParticipantExtraStack,
  RoleTagChip,
  SETTINGS_PANEL_COLLAPSED_WIDTH,
  SettingsCard,
  SettingsCardContent,
  RollButton,
  SettingsStack,
} from '@/components/chat-roll/chatRollPageStyles'
import { ChatRollEditSessionDialog } from '@/components/chat-roll/session/ChatRollEditSessionDialog'
import { ChatRollSessionArchiveDialog } from '@/components/chat-roll/session/ChatRollSessionArchiveDialog'
import { ChatRollSessionErrorState } from '@/components/chat-roll/session/ChatRollSessionErrorState'
import { ChatRollSessionHeaderSection } from '@/components/chat-roll/session/ChatRollSessionHeaderSection'
import { SessionPageBreadcrumbBar } from '@/components/session/SessionPageBreadcrumbBar'
import { ChatRollKickChatCollapsedRail } from '@/components/chat-roll/session/ChatRollKickChatCollapsedRail'
import { ChatRollKickChatSection } from '@/components/chat-roll/session/ChatRollKickChatSection'
import { ChatRollWinResponseChip } from '@/components/chat-roll/session/ChatRollWinResponseChip'
import { ChatRollWinnerNickTooltipContent } from '@/components/chat-roll/session/ChatRollWinnerNickTooltipContent'
import { ChatRollSessionSettingsCollapsedRail } from '@/components/chat-roll/session/ChatRollSessionSettingsCollapsedRail'
import { ChatRollSessionSettingsChrome } from '@/components/chat-roll/session/ChatRollSessionSettingsChrome'
import { ChatRollSessionSettingsLeftPanel } from '@/components/chat-roll/session/ChatRollSessionSettingsLeftPanel'
import { ChatRollSessionLoadingState } from '@/components/chat-roll/session/ChatRollSessionLoadingState'
import { ChatRollRollRevealOverlay } from '@/components/chat-roll/session/ChatRollRollRevealOverlay'
import { ChatRollSessionUnsavedLeaveDialog } from '@/components/chat-roll/session/ChatRollSessionUnsavedLeaveDialog'
import {
  chatRollSessionPageShellSx,
  chatRollSessionWorkspaceCardSx,
  chatRollSessionWorkspaceColumnSx,
  chatRollSessionWorkspaceGridSx,
} from '@/components/chat-roll/session/chat-roll-session-workspace-layout'
import {
  chatRollModule,
  getChatRollWinRowBorderColor,
  getChatRollWinSectionKey,
  sortChatRollWinsForDisplay,
} from '@/components/chat-roll/session/chat-roll-session-utils'
import { ModulePageShell } from '@/components/ModulePageShell'
import {
  ModulePageSectionChrome,
  ModulePageSections,
} from '@/components/ModulePageSections'
import { SessionEntitlementNoticesSection } from '@/components/session/SessionEntitlementNoticesSection'
import { SectionHeader } from '@/components/SectionHeader'
import {
  canGoLiveChatRollSession,
  canMutateWithEntitlements,
  isOverLimit,
} from '@/lib/entitlements'
import type { EntitlementEnvelope } from '@/lib/entitlements'
import { useAuth } from '@/context/AuthContext'
import { useSetBreadcrumbLabel } from '@/context/BreadcrumbContext'
import { useNotification } from '@/context/NotificationContext'
import { useChatRollSessionSettingsDraft } from '@/hooks/useChatRollSessionSettingsDraft'
import {
  getChatRollRoleChipLabel,
  getChatRollRoleMeta,
  computeParticipantCoefficient,
  formatCoefficient,
  sortChatRollParticipantsForDisplay,
} from '@/lib/chat-roll'
import { attachChatRollAudioUnlock, chatRollAudio } from '@/lib/chat-roll-audio'
import { formatTime } from '@/lib/format-date-time'
import {
  buildChatRollSettingsPatch,
  parseWinnerResponseSecondsDraftInput,
  updateRoleWeightInDraft,
  validateChatRollSettingsDraftKeyword,
  validateChatRollSettingsDraftRoleWeights,
  validateChatRollSettingsDraftWinnerResponseSeconds,
} from '@/lib/chat-roll-session-settings'
import {
  useChatRollSession,
  useDeleteAllChatRollParticipants,
  useDeleteAllChatRollWins,
  useDeleteChatRollParticipant,
  useDeleteChatRollWin,
  useGoLiveChatRollSession,
  usePatchChatRollSession,
  useRollChatRoll,
} from '@/queries/use-chat-roll-session'

const WorkspaceGrid = styled(Grid)(({ theme }) => chatRollSessionWorkspaceGridSx(theme))

function workspaceMainColumnSx(
  settingsExpanded: boolean,
  kickChatExpanded: boolean,
  theme: Theme,
) {
  return {
    ...chatRollSessionWorkspaceColumnSx(theme),
    ...(!settingsExpanded || !kickChatExpanded
      ? {
          flex: { lg: 1 },
        }
      : {}),
  }
}

function collapsedPanelColumnSx(expanded: boolean, theme: Theme) {
  return {
    ...chatRollSessionWorkspaceColumnSx(theme),
    ...(expanded
      ? {}
      : {
          width: { lg: SETTINGS_PANEL_COLLAPSED_WIDTH },
          maxWidth: { lg: SETTINGS_PANEL_COLLAPSED_WIDTH },
          flex: { lg: `0 0 ${SETTINGS_PANEL_COLLAPSED_WIDTH}px` },
        }),
  }
}

function settingsColumnSx(settingsExpanded: boolean, theme: Theme) {
  return collapsedPanelColumnSx(settingsExpanded, theme)
}

function kickChatColumnSx(kickChatExpanded: boolean, theme: Theme) {
  return collapsedPanelColumnSx(kickChatExpanded, theme)
}

function NameListCard({
  title,
  icon,
  iconVariant = 'info',
  emptyLabel,
  removeAriaLabel,
  rows,
  renderRowExtra,
  renderRowSubtitle,
  onClearAll,
  onRemove,
  onCopyRow,
  copyRowTooltip,
  resolveRowBorderColor,
  isRowInactive,
  inactiveSectionLabel,
  activeSectionLabel,
  getRowSectionKey,
  sectionLabels,
  readOnly,
}: {
  title: string
  icon: TileIcon
  iconVariant?: IconTileVariant
  emptyLabel: string
  removeAriaLabel: string
  rows: { id: number; displayName: string }[]
  renderRowExtra?: (row: { id: number; displayName: string }) => ReactNode
  renderRowSubtitle?: (row: { id: number; displayName: string }) => ReactNode
  onClearAll: () => void
  onRemove: (id: number) => void
  onCopyRow?: (row: { id: number; displayName: string }) => void
  copyRowTooltip?: string
  resolveRowBorderColor?: (row: { id: number; displayName: string }) => string
  isRowInactive?: (row: { id: number; displayName: string }) => boolean
  inactiveSectionLabel?: string
  activeSectionLabel?: string
  getRowSectionKey?: (row: { id: number; displayName: string }) => string
  sectionLabels?: Record<string, string>
  readOnly: boolean
}) {
  const { t } = useTranslation()

  const showParticipantSectionLabels =
    Boolean(isRowInactive && activeSectionLabel && inactiveSectionLabel) &&
    rows.some((row) => isRowInactive(row)) &&
    rows.some((row) => !isRowInactive(row))

  const sectionCaptionSx = { m: 0, fontWeight: 600 }

  return (
    <WorkspaceListCard elevation={0} sx={chatRollSessionWorkspaceCardSx}>
      <WorkspaceListCardContent>
        <WorkspaceSectionHeader>
          <SectionHeader
            title={title}
            icon={icon}
            iconVariant={iconVariant}
            showDivider={false}
            action={
              <Button
                size="small"
                variant="text"
                onClick={onClearAll}
                disabled={rows.length === 0 || readOnly}
              >
                {t('common.clearAll')}
              </Button>
            }
          />
        </WorkspaceSectionHeader>

        {rows.length === 0 ? (
          <EmptyListText
            variant="body2"
            color="text.secondary"
            sx={{ flex: 1, minHeight: 0 }}
          >
            {emptyLabel}
          </EmptyListText>
        ) : (
          <ListRowsStack>
            {rows.map((row, index) => {
              const inactive = isRowInactive?.(row) ?? false
              const showInactiveDivider =
                inactive &&
                index > 0 &&
                !(isRowInactive?.(rows[index - 1]) ?? false)
              const sectionKey = getRowSectionKey?.(row)
              const prevSectionKey =
                index > 0 ? getRowSectionKey?.(rows[index - 1]) : undefined
              const showGenericSectionHeader =
                Boolean(getRowSectionKey && sectionLabels && sectionKey) &&
                (index === 0 || sectionKey !== prevSectionKey)

              return (
                <Fragment key={row.id}>
                  {index === 0 && !inactive && showParticipantSectionLabels ? (
                    <Typography
                      variant="caption"
                      color="text.secondary"
                      component="p"
                      sx={{ ...sectionCaptionSx, pb: 0.25 }}
                    >
                      {activeSectionLabel}
                    </Typography>
                  ) : null}
                  {showInactiveDivider ? (
                    <Stack spacing={0.5} sx={{ pt: 0.5, pb: 0.25 }}>
                      {inactiveSectionLabel ? (
                        <Typography
                          variant="caption"
                          color="text.secondary"
                          component="p"
                          sx={sectionCaptionSx}
                        >
                          {inactiveSectionLabel}
                        </Typography>
                      ) : null}
                      <Divider />
                    </Stack>
                  ) : null}
                  {showGenericSectionHeader ? (
                    <Stack
                      spacing={0.5}
                      sx={{ pt: index > 0 ? 0.5 : 0, pb: 0.25 }}
                    >
                      {index > 0 ? <Divider /> : null}
                      <Typography
                        variant="caption"
                        color="text.secondary"
                        component="p"
                        sx={sectionCaptionSx}
                      >
                        {sectionLabels![sectionKey!]}
                      </Typography>
                    </Stack>
                  ) : null}
                  <ListRowStack
                    sx={{
                      ...(resolveRowBorderColor
                        ? { borderColor: resolveRowBorderColor(row) }
                        : {}),
                      ...(inactive
                        ? { opacity: 0.45 }
                        : {}),
                    }}
                  >
                <ListRowPrimaryStack
                  direction={renderRowSubtitle ? 'row' : 'column'}
                  spacing={renderRowSubtitle ? 1 : 0.25}
                  sx={{
                    alignItems: renderRowSubtitle ? 'center' : 'stretch',
                  }}
                >
                  <Tooltip title={row.displayName} arrow>
                    <ListRowNameTooltipWrap>
                      <ListRowName variant="body2">{row.displayName}</ListRowName>
                    </ListRowNameTooltipWrap>
                  </Tooltip>
                  {renderRowSubtitle?.(row)}
                </ListRowPrimaryStack>
                {renderRowExtra?.(row)}
                {onCopyRow ? (
                  <Tooltip
                    title={
                      copyRowTooltip ??
                      t('table.copyNickAria', { nick: row.displayName })
                    }
                    arrow
                  >
                    <span style={{ display: 'inline-flex' }}>
                      <IconButton
                        size="small"
                        aria-label={
                          copyRowTooltip ??
                          t('table.copyNickAria', { nick: row.displayName })
                        }
                        onClick={() => onCopyRow(row)}
                      >
                        <ContentCopyIcon sx={{ fontSize: 16 }} aria-hidden />
                      </IconButton>
                    </span>
                  </Tooltip>
                ) : null}
                <Tooltip title={removeAriaLabel} arrow>
                  <span style={{ display: 'inline-flex' }}>
                    <IconButton
                      size="small"
                      aria-label={removeAriaLabel}
                      onClick={() => onRemove(row.id)}
                      disabled={readOnly}
                    >
                      <DeleteIcon fontSize="small" />
                    </IconButton>
                  </span>
                </Tooltip>
              </ListRowStack>
                </Fragment>
              )
            })}
          </ListRowsStack>
        )}
      </WorkspaceListCardContent>
    </WorkspaceListCard>
  )
}

export function ChatRollSessionPage() {
  const { t } = useTranslation()
  const { id } = useParams()
  const chatRollId = Number.parseInt(id ?? '', 10)
  const isValidId = Number.isFinite(chatRollId)
  const { user } = useAuth()
  const {
    data: session,
    isLoading,
    error: sessionError,
  } = useChatRollSession(user?.accountId, isValidId ? chatRollId : Number.NaN)

  const record = session?.record ?? null
  const accountId = user?.accountId

  const error = !isValidId
    ? t('chatRoll.sessionNotFound')
    : sessionError instanceof Error
      ? sessionError.message
      : sessionError
        ? t('chatRoll.couldNotLoadSession')
        : null

  useSetBreadcrumbLabel(
    record
      ? `${t('chatRoll.historyCardIndex', { index: record.id })} ${record.title}`
      : null,
  )

  if (isLoading) {
    return <ChatRollSessionLoadingState />
  }

  if (error || !record || !session || accountId === undefined) {
    return (
      <ChatRollSessionErrorState
        message={error ?? t('chatRoll.sessionNotFound')}
      />
    )
  }

  return (
    <ChatRollSessionWorkspace
      accountId={accountId}
      chatRollId={chatRollId}
      record={record}
      participants={session.participants}
      wins={session.wins}
      envelope={session.envelope}
    />
  )
}

type ChatRollSessionWorkspaceProps = {
  accountId: number
  chatRollId: number
  record: ChatRollRecord
  participants: ChatRollParticipant[]
  wins: ChatRollWin[]
  envelope?: EntitlementEnvelope
}

function ChatRollSessionWorkspace(props: ChatRollSessionWorkspaceProps) {
  const { t } = useTranslation()
  const theme = useTheme()
  const { showError, showSuccess } = useNotification()
  const [keywordError, setKeywordError] = useState<string | null>(null)
  const [leaveDialogOpen, setLeaveDialogOpen] = useState(false)
  const [archiveSessionDialogOpen, setArchiveSessionDialogOpen] = useState(false)
  const [editSessionDialogOpen, setEditSessionDialogOpen] = useState(false)
  const [rollRevealOpen, setRollRevealOpen] = useState(false)
  const [rollRevealWin, setRollRevealWin] = useState<ChatRollWin | null>(null)

  const { record, participants, wins, accountId, chatRollId, envelope } = props
  const readOnly = isChatRollReadOnly(record)

  const participantsForDisplay = useMemo(
    () => sortChatRollParticipantsForDisplay(participants),
    [participants],
  )

  const eligibleParticipantCount = useMemo(
    () =>
      participants.filter((participant) => participant.isEligibleForRoll !== false)
        .length,
    [participants],
  )

  const isParticipantInactive = (participantId: number) =>
    participants.find((participant) => participant.id === participantId)
      ?.isEligibleForRoll === false

  const participantActiveCount = useMemo(
    () =>
      participantsForDisplay.filter(
        (participant) => participant.isEligibleForRoll !== false,
      ).length,
    [participantsForDisplay],
  )

  const participantInactiveCount = useMemo(
    () => participantsForDisplay.length - participantActiveCount,
    [participantsForDisplay, participantActiveCount],
  )

  const winsForDisplay = useMemo(
    () => sortChatRollWinsForDisplay(wins),
    [wins],
  )

  const winnerSectionCounts = useMemo(() => {
    const counts = { confirmed: 0, pending: 0, no_response: 0 }
    for (const win of winsForDisplay) {
      counts[getChatRollWinSectionKey(win.responseStatus)] += 1
    }
    return counts
  }, [winsForDisplay])

  const winnerSectionLabels = useMemo(
    () => ({
      confirmed: t(record.hidePeopleCounts ? 'chatRoll.winnersSectionConfirmed' : 'chatRoll.winnersSectionConfirmedWithCount', {
        count: winnerSectionCounts.confirmed,
      }),
      pending: t(record.hidePeopleCounts ? 'chatRoll.winnersSectionAwaiting' : 'chatRoll.winnersSectionAwaitingWithCount', {
        count: winnerSectionCounts.pending,
      }),
      no_response: t(record.hidePeopleCounts ? 'chatRoll.winnersSectionNoResponse' : 'chatRoll.winnersSectionNoResponseWithCount', {
        count: winnerSectionCounts.no_response,
      }),
    }),
    [t, winnerSectionCounts, record.hidePeopleCounts],
  )

  const canMutate = canMutateWithEntitlements(envelope)

  const settingsSaveMutation = usePatchChatRollSession(accountId, chatRollId)
  const sessionPatchMutation = usePatchChatRollSession(accountId, chatRollId)
  const goLiveMutation = useGoLiveChatRollSession(accountId, chatRollId)
  const liveActionPending = goLiveMutation.isPending
  const rollMutation = useRollChatRoll(accountId, chatRollId)
  const deleteParticipantMutation = useDeleteChatRollParticipant(
    accountId,
    chatRollId,
  )
  const deleteAllParticipantsMutation = useDeleteAllChatRollParticipants(
    accountId,
    chatRollId,
  )
  const deleteWinMutation = useDeleteChatRollWin(accountId, chatRollId)
  const deleteAllWinsMutation = useDeleteAllChatRollWins(accountId, chatRollId)

  const roleMeta = useMemo(() => getChatRollRoleMeta(t), [t])

  const rollRevealWinSynced = useMemo(() => {
    if (!rollRevealWin) {
      return null
    }
    return wins.find((row) => row.id === rollRevealWin.id) ?? rollRevealWin
  }, [rollRevealWin, wins])

  const rollWinSoundPlayedForIdRef = useRef<number | null>(null)
  const winsConfirmBaselineReadyRef = useRef(false)
  const confirmedWinSoundPlayedRef = useRef<Set<number>>(new Set())

  useEffect(() => attachChatRollAudioUnlock(), [])

  useEffect(() => {
    const winId = rollRevealWin?.id
    if (!winId || rollWinSoundPlayedForIdRef.current === winId) {
      return
    }
    rollWinSoundPlayedForIdRef.current = winId
    chatRollAudio.playRollWin()
  }, [rollRevealWin?.id])

  useEffect(() => {
    if (!winsConfirmBaselineReadyRef.current) {
      for (const win of wins) {
        if (win.responseStatus === 'confirmed') {
          confirmedWinSoundPlayedRef.current.add(win.id)
        }
      }
      winsConfirmBaselineReadyRef.current = true
      return
    }

    for (const win of wins) {
      if (
        win.responseStatus === 'confirmed' &&
        !confirmedWinSoundPlayedRef.current.has(win.id)
      ) {
        confirmedWinSoundPlayedRef.current.add(win.id)
        chatRollAudio.playWinnerConfirmed()
      }
    }
  }, [wins])

  const { draft, isDirty, resetDraft, updateDraft } =
    useChatRollSessionSettingsDraft(record)

  const shouldBlockNavigation = isDirty && !readOnly
  const blocker = useBlocker(shouldBlockNavigation)

  useEffect(() => {
    if (blocker.state === 'blocked') {
      setLeaveDialogOpen(true)
    }
  }, [blocker.state])

  function patchSession(body: Parameters<typeof sessionPatchMutation.mutate>[0]) {
    if (readOnly) {
      return
    }

    sessionPatchMutation.mutate(body, {
      onError: (patchError) => {
        showError(
          patchError instanceof Error
            ? patchError.message
            : t('chatRoll.couldNotSaveSettings'),
        )
      },
    })
  }

  function handleCopyWinnerNick(displayName: string) {
    void navigator.clipboard
      .writeText(displayName)
      .then(() => showSuccess(t('chatRoll.winnerNickCopied')))
      .catch(() => showError(t('chatRoll.couldNotCopyWinnerNick')))
  }

  function handleSaveSettings() {
    if (!validateChatRollSettingsDraftKeyword(draft)) {
      setKeywordError(t('chatRoll.keywordRequired'))
      return
    }

    setKeywordError(null)

    if (!validateChatRollSettingsDraftWinnerResponseSeconds(draft)) {
      return
    }

    if (!validateChatRollSettingsDraftRoleWeights(draft)) {
      return
    }

    const body = buildChatRollSettingsPatch(record, draft)
    if (Object.keys(body).length === 0) {
      return
    }

    settingsSaveMutation.mutate(body, {
      onSuccess: () => {
        showSuccess(t('chatRoll.settingsSaved'))
      },
      onError: (patchError) => {
        showError(
          patchError instanceof Error
            ? patchError.message
            : t('chatRoll.couldNotSaveSettings'),
        )
      },
    })
  }

  function handleStayOnPage() {
    setLeaveDialogOpen(false)
    if (blocker.state === 'blocked') {
      blocker.reset()
    }
  }

  function handleLeavePage() {
    setLeaveDialogOpen(false)
    resetDraft()
    if (blocker.state === 'blocked') {
      blocker.proceed()
    }
  }

  function handleRoll() {
    if (rollRevealOpen) {
      return
    }

    void chatRollAudio.unlock()
    setRollRevealWin(null)
    rollWinSoundPlayedForIdRef.current = null
    setRollRevealOpen(true)

    rollMutation.mutate(undefined, {
      onSuccess: (win) => {
        setRollRevealWin(win)
      },
      onError: (rollError) => {
        setRollRevealOpen(false)
        setRollRevealWin(null)
        showError(
          rollError instanceof Error
            ? rollError.message
            : t('chatRoll.noEligibleParticipants'),
        )
      },
    })
  }

  function handleRollRevealClose() {
    const name = rollRevealWin?.displayName
    setRollRevealOpen(false)
    setRollRevealWin(null)
    if (name) {
      showSuccess(t('chatRoll.rollWon', { name }))
    }
  }

  function renderParticipantExtra(participant: ChatRollParticipant) {
    const coefficient = computeParticipantCoefficient(
      {
        id: String(participant.id),
        displayName: participant.displayName,
        roleIds: participant.roleIds,
      },
      record.roleSettings,
      record.combineMode,
    )

    return (
      <ParticipantExtraStack>
        {participant.roleIds.map((roleId) => (
          <RoleTagChip
            key={roleId}
            label={getChatRollRoleChipLabel(t, roleId)}
            size="small"
          />
        ))}
        <CoefficientChip label={formatCoefficient(coefficient)} size="small" />
      </ParticipantExtraStack>
    )
  }

  const [settingsExpanded, setSettingsExpanded] = useState(true)
  const [kickChatExpanded, setKickChatExpanded] = useState(true)

  const settingsDisabled =
    readOnly || settingsSaveMutation.isPending || !canMutate
  const winnerResponseSecondsError =
    !validateChatRollSettingsDraftWinnerResponseSeconds(draft)
      ? t('chatRoll.winnerResponseSecondsOutOfRange')
      : null
  const canSaveSettings =
    isDirty &&
    validateChatRollSettingsDraftKeyword(draft) &&
    validateChatRollSettingsDraftWinnerResponseSeconds(draft) &&
    validateChatRollSettingsDraftRoleWeights(draft) &&
    !settingsSaveMutation.isPending &&
    !readOnly &&
    canMutate

  return (
    <ModulePageShell moduleId="chat-roll" spacing={0} sx={chatRollSessionPageShellSx(theme)}>
      <ModulePageSections
        sx={{
          flex: { lg: '1 1 0' },
          minHeight: 0,
          minWidth: 0,
          width: '100%',
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        <ModulePageSectionChrome>
          <SessionPageBreadcrumbBar module={chatRollModule} />
        </ModulePageSectionChrome>

        <ModulePageSectionChrome>
          <ChatRollSessionHeaderSection
            record={record}
        onOpenArchiveDialog={() => setArchiveSessionDialogOpen(true)}
        onOpenEditDialog={() => setEditSessionDialogOpen(true)}
        goLiveDisabled={!canGoLiveChatRollSession(envelope)}
        onGoLive={() => {
          goLiveMutation.mutate(undefined, {
            onSuccess: (updated) =>
              showSuccess(
                formatChatRollLiveSessionHint(
                  t,
                  updated.isAcceptingParticipants,
                ),
              ),
            onError: (error) =>
              showError(
                error instanceof Error
                  ? error.message
                  : t('chatRoll.couldNotGoLive'),
              ),
          })
        }}
        liveActionPending={liveActionPending}
        centerAction={
          !readOnly ? (
            <RollButton
              variant="contained"
              size="medium"
              color="primary"
              startIcon={<ReplayIcon />}
              onClick={handleRoll}
              disabled={
                !canMutate ||
                eligibleParticipantCount <= 1 ||
                rollMutation.isPending ||
                rollRevealOpen
              }
            >
              {t('chatRoll.roll')}
            </RollButton>
          ) : undefined
        }
        primaryActions={
          !readOnly ? (
            <Button
              variant="outlined"
              size="small"
              startIcon={
                record.isAcceptingParticipants ? (
                  <PauseIcon fontSize="small" />
                ) : (
                  <PlayArrowIcon fontSize="small" />
                )
              }
              disabled={sessionPatchMutation.isPending || !canMutate}
              onClick={() =>
                patchSession({
                  is_accepting_participants: !record.isAcceptingParticipants,
                })
              }
            >
              {record.isAcceptingParticipants
                ? t('chatRoll.pauseEntries')
                : t('chatRoll.resumeEntries')}
            </Button>
          ) : undefined
        }
          />
        </ModulePageSectionChrome>

      {isOverLimit(envelope) ? (
        <ModulePageSectionChrome>
          <SessionEntitlementNoticesSection
            envelope={envelope}
            module="chatRoll"
          />
        </ModulePageSectionChrome>
      ) : null}

      <WorkspaceGrid container spacing={3}>
        <Grid
          size={{ xs: 12, lg: settingsExpanded ? 3 : 'auto' }}
          sx={settingsColumnSx(settingsExpanded, theme)}
        >
          {settingsExpanded ? (
            <SettingsCard elevation={0} sx={chatRollSessionWorkspaceCardSx}>
                <SettingsCardContent>
                  <ChatRollSessionSettingsChrome
                    readOnly={readOnly}
                    isDirty={isDirty}
                    canSave={canSaveSettings}
                    isSaving={settingsSaveMutation.isPending}
                    onSave={handleSaveSettings}
                    onCollapse={() => setSettingsExpanded(false)}
                  />

                  <WorkspaceSectionScrollBody>
                    <SettingsStack>
                      <ChatRollSessionSettingsLeftPanel
                      draft={draft}
                      keywordError={keywordError}
                      winnerResponseSecondsError={winnerResponseSecondsError}
                      settingsDisabled={settingsDisabled}
                      onKeywordChange={(value) => {
                        updateDraft((current) => ({ ...current, keyword: value }))
                        if (value.trim()) {
                          setKeywordError(null)
                        }
                      }}
                      onCombineModeChange={(mode) =>
                        updateDraft((current) => ({ ...current, combineMode: mode }))
                      }
                      onHidePeopleCountsChange={(checked) =>
                        updateDraft((current) => ({ ...current, hidePeopleCounts: checked }))
                      }
                      onExcludeWinnerChange={(checked) =>
                        updateDraft((current) => ({
                          ...current,
                          excludeWinnerAfterRoll: checked,
                        }))
                      }
                      onShowWinnerResponseInRevealChange={(checked) =>
                        updateDraft((current) => ({
                          ...current,
                          showWinnerResponseInReveal: checked,
                        }))
                      }
                      onWinnerResponseEnabledChange={(checked) =>
                        updateDraft((current) => ({
                          ...current,
                          winnerResponseEnabled: checked,
                        }))
                      }
                      onWinnerResponseSecondsChange={(raw) =>
                        updateDraft((current) => ({
                          ...current,
                          winnerResponseSeconds:
                            parseWinnerResponseSecondsDraftInput(raw),
                        }))
                      }
                      roleMeta={roleMeta}
                      onRoleToggle={(roleId, enabled) =>
                        updateDraft((current) => ({
                          ...current,
                          roleSettings: {
                            ...current.roleSettings,
                            [roleId]: { ...current.roleSettings[roleId], enabled },
                          },
                        }))
                      }
                      onRoleWeightChange={(roleId, raw) =>
                        updateDraft((current) =>
                          updateRoleWeightInDraft(current, roleId, raw),
                        )
                      }
                      />
                    </SettingsStack>
                  </WorkspaceSectionScrollBody>
                </SettingsCardContent>
            </SettingsCard>
          ) : (
            <ChatRollSessionSettingsCollapsedRail
              readOnly={readOnly}
              isDirty={isDirty}
              canSave={canSaveSettings}
              isSaving={settingsSaveMutation.isPending}
              onExpand={() => setSettingsExpanded(true)}
              onSave={handleSaveSettings}
            />
          )}
        </Grid>
        <Grid
          size={{ xs: 12, lg: kickChatExpanded ? 3 : 'auto' }}
          sx={kickChatColumnSx(kickChatExpanded, theme)}
        >
          {kickChatExpanded ? (
            <ChatRollKickChatSection
              accountId={accountId}
              onCollapse={() => setKickChatExpanded(false)}
            />
          ) : (
            <ChatRollKickChatCollapsedRail
              onExpand={() => setKickChatExpanded(true)}
            />
          )}
        </Grid>
        <Grid
          size={{ xs: 12, lg: 3 }}
          sx={workspaceMainColumnSx(settingsExpanded, kickChatExpanded, theme)}
        >
          <NameListCard
            title={t(record.hidePeopleCounts ? 'chatRoll.participantsTitle' : 'chatRoll.participantsTitleWithCount', {
              count: participantsForDisplay.length,
            })}
            icon={GroupIcon}
            emptyLabel={t('chatRoll.noParticipants')}
            removeAriaLabel={t('chatRoll.removeParticipant')}
            rows={participantsForDisplay}
            isRowInactive={(row) => isParticipantInactive(row.id)}
            activeSectionLabel={t(record.hidePeopleCounts ? 'chatRoll.participantsActiveLabel' : 'chatRoll.participantsActiveLabelWithCount', {
              count: participantActiveCount,
            })}
            inactiveSectionLabel={t(record.hidePeopleCounts ? 'chatRoll.participantsInactiveLabel' : 'chatRoll.participantsInactiveLabelWithCount', {
              count: participantInactiveCount,
            })}
            renderRowExtra={(row) =>
              renderParticipantExtra(
                participantsForDisplay.find(
                  (participant) => participant.id === row.id,
                )!,
              )
            }
            readOnly={readOnly}
            onClearAll={() =>
              deleteAllParticipantsMutation.mutate(undefined, {
                onError: () => showError(t('chatRoll.couldNotClearParticipants')),
              })
            }
            onRemove={(participantId) =>
              deleteParticipantMutation.mutate(participantId, {
                onError: () => showError(t('chatRoll.couldNotRemoveParticipant')),
              })
            }
          />
        </Grid>
        <Grid
          size={{ xs: 12, lg: 3 }}
          sx={workspaceMainColumnSx(settingsExpanded, kickChatExpanded, theme)}
        >
          <NameListCard
            title={t(record.hidePeopleCounts ? 'chatRoll.winnersTitle' : 'chatRoll.winnersTitleWithCount', { count: wins.length })}
            icon={EmojiEventsIcon}
            iconVariant="primary"
            emptyLabel={t('chatRoll.noWinners')}
            removeAriaLabel={t('chatRoll.removeWinner')}
            rows={winsForDisplay}
            getRowSectionKey={(row) => {
              const win = winsForDisplay.find((entry) => entry.id === row.id)
              return win
                ? getChatRollWinSectionKey(win.responseStatus)
                : 'confirmed'
            }}
            sectionLabels={winnerSectionLabels}
            renderRowSubtitle={(row) => {
              const win = winsForDisplay.find((entry) => entry.id === row.id)
              if (!win) {
                return null
              }
              const timeLabel = formatTime(win.createdAt)
              return (
                <Tooltip
                  title={<ChatRollWinnerNickTooltipContent win={win} />}
                  arrow
                >
                  <ListRowMetaTooltipWrap>
                    <ListRowMeta variant="caption" color="text.secondary" noWrap>
                      <time dateTime={win.createdAt}>{timeLabel}</time>
                    </ListRowMeta>
                  </ListRowMetaTooltipWrap>
                </Tooltip>
              )
            }}
            renderRowExtra={(row) => {
              const win = winsForDisplay.find((entry) => entry.id === row.id)
              return win ? <ChatRollWinResponseChip win={win} /> : null
            }}
            readOnly={readOnly}
            copyRowTooltip={t('table.copyNickname')}
            onCopyRow={(row) => handleCopyWinnerNick(row.displayName)}
            resolveRowBorderColor={(row) => {
              const win = winsForDisplay.find((entry) => entry.id === row.id)
              return win ? getChatRollWinRowBorderColor(win, theme) : theme.palette.divider
            }}
            onClearAll={() =>
              deleteAllWinsMutation.mutate(undefined, {
                onError: () => showError(t('chatRoll.couldNotClearWinners')),
              })
            }
            onRemove={(winId) =>
              deleteWinMutation.mutate(winId, {
                onError: () => showError(t('chatRoll.couldNotRemoveWinner')),
              })
            }
          />
        </Grid>
      </WorkspaceGrid>
      </ModulePageSections>

      <ChatRollEditSessionDialog
        accountId={accountId}
        chatRollId={chatRollId}
        record={record}
        open={editSessionDialogOpen}
        onClose={() => setEditSessionDialogOpen(false)}
      />
      <ChatRollSessionArchiveDialog
        accountId={accountId}
        chatRollId={chatRollId}
        record={record}
        open={archiveSessionDialogOpen}
        onClose={() => setArchiveSessionDialogOpen(false)}
      />

      <ChatRollSessionUnsavedLeaveDialog
        open={leaveDialogOpen}
        onStay={handleStayOnPage}
        onLeave={handleLeavePage}
      />

      <ChatRollRollRevealOverlay
        open={rollRevealOpen}
        win={rollRevealWinSynced}
        showWinnerResponseInReveal={record.showWinnerResponseInReveal}
        winnerResponseSeconds={record.winnerResponseSeconds}
        onClose={handleRollRevealClose}
      />
    </ModulePageShell>
  )
}
