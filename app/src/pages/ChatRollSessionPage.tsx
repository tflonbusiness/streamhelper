import { WinnerCount } from '@/components/chat-roll/session/WinnerCount'
import { useVirtualizer } from '@tanstack/react-virtual'
import { MenuItem, Select, CircularProgress, InputAdornment } from '@mui/material'
import SearchRounded from '@mui/icons-material/SearchRounded'
import ShuffleRounded from '@mui/icons-material/ShuffleRounded'
import CheckRounded from '@mui/icons-material/CheckRounded'
import { RollAvatar } from '@/components/chat-roll/session/RollAvatar'
import { RollKeywordEditor } from '@/components/chat-roll/session/RollKeywordEditor'
import type { RollPresentation } from '@/api/chat-roll'
import '@/components/chat-roll/session/chat-roll-session.css'
import {
  Badge,
  Button,
  Divider,
  Dialog,
  DialogTitle,
  DialogActions,
  DialogContent,
  TextField,
  IconButton,
  Stack,
  Tooltip,
  Typography,
} from '@mui/material'
import { ChatRollPanels } from '@/components/chat-roll/session/ChatRollPanels'
import DensitySmallRounded from '@mui/icons-material/DensitySmallRounded'
import { colors } from '@/theme/colors'
import TuneRounded from '@mui/icons-material/TuneRounded'
import ChatBubbleOutlineRounded from '@mui/icons-material/ChatBubbleOutlineRounded'
import DeleteSweepOutlined from '@mui/icons-material/DeleteSweepOutlined'
import { useTheme } from '@mui/material/styles'
import { useTranslation } from 'react-i18next'
import DeleteIcon from '@mui/icons-material/DeleteOutlineRounded'
import ContentCopyIcon from '@mui/icons-material/ContentCopy'
import PauseIcon from '@mui/icons-material/Pause'
import PlayArrowIcon from '@mui/icons-material/PlayArrow'
import EmojiEventsIcon from '@mui/icons-material/EmojiEvents'
import GroupIcon from '@mui/icons-material/Group'
import {
  type ReactNode,
  useCallback,
  useEffectEvent,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
import { useBlocker, useParams } from 'react-router-dom'
import type { ChatRollParticipant, ChatRollRecord, ChatRollWin } from '@/api/chat-roll'
import { isChatRollReadOnly } from '@/api/chat-roll'
import { formatChatRollLiveSessionHint } from '@/components/chat-roll/chat-roll-page/chat-roll-page-utils'
import {
  CoefficientChip,
  EmptyListText,
  WorkspaceListCard,
  WorkspaceListCardContent,
  ListRowMeta,
  ListRowMetaTooltipWrap,
  ListRowName,
  ListRowNameTooltipWrap,
  ListRowPrimaryStack,
  ListRowStack,
  ListRowsStack,
  ParticipantExtraStack,
  RoleTagChip,
  RollButton,
} from '@/components/chat-roll/chatRollPageStyles'
import { ChatRollEditSessionDialog } from '@/components/chat-roll/session/ChatRollEditSessionDialog'
import { ChatRollSessionArchiveDialog } from '@/components/chat-roll/session/ChatRollSessionArchiveDialog'
import { ChatRollSessionErrorState } from '@/components/chat-roll/session/ChatRollSessionErrorState'
import { ChatRollSessionHeaderSection } from '@/components/chat-roll/session/ChatRollSessionHeaderSection'
import { SessionPageBreadcrumbBar } from '@/components/session/SessionPageBreadcrumbBar'
import { ChatRollKickChatSection } from '@/components/chat-roll/session/ChatRollKickChatSection'
import { ChatRollWinResponseChip } from '@/components/chat-roll/session/ChatRollWinResponseChip'
import { ChatRollWinnerNickTooltipContent } from '@/components/chat-roll/session/ChatRollWinnerNickTooltipContent'
import { ChatRollSessionSettingsChrome } from '@/components/chat-roll/session/ChatRollSessionSettingsChrome'
import { ChatRollSessionSettingsLeftPanel } from '@/components/chat-roll/session/ChatRollSessionSettingsLeftPanel'
import { ChatRollSessionLoadingState } from '@/components/chat-roll/session/ChatRollSessionLoadingState'
import { ChatRollRollRevealOverlay } from '@/components/chat-roll/session/ChatRollRollRevealOverlay'
import { ChatRollSessionUnsavedLeaveDialog } from '@/components/chat-roll/session/ChatRollSessionUnsavedLeaveDialog'
import {
  chatRollSessionPageShellSx,
  chatRollSessionWorkspaceCardSx,
} from '@/components/chat-roll/session/chat-roll-session-workspace-layout'
import {
  chatRollModule,
  getChatRollWinRowBorderColor,
  getChatRollWinSectionKey,
  sortChatRollWinsForDisplay,
} from '@/components/chat-roll/session/chat-roll-session-utils'
import { ModulePageShell } from '@/components/ModulePageShell'
import { ModulePageSectionChrome, ModulePageSections } from '@/components/ModulePageSections'
import { SessionEntitlementNoticesSection } from '@/components/session/SessionEntitlementNoticesSection'
import { ChatRollPanelHeader } from '@/components/chat-roll/session/ChatRollPanelHeader'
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

function NameListCard({
  title,
  icon,
  emptyLabel,
  removeAriaLabel,
  rows,
  renderRowExtra,
  renderRowSubtitle,
  onClearAll,
  clearTitle,
  searchable = false,
  presentation,
  onPresentation,
  clearing,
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
  icon: ReactNode
  emptyLabel: string
  removeAriaLabel: string
  rows: { id: number; displayName: string }[]
  renderRowExtra?: (row: { id: number; displayName: string }) => ReactNode
  renderRowSubtitle?: (row: { id: number; displayName: string }) => ReactNode
  onClearAll: () => void
  clearTitle: string
  searchable?: boolean
  presentation?: RollPresentation
  onPresentation?: (update: RollPresentation) => void
  clearing: boolean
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

  const [initialIds] = useState(() => new Set(rows.map((row) => row.id)))
  const [confirm, setConfirm] = useState(false)
  const [filter, setFilter] = useState('')
  const compact = presentation?.compact ?? false
  const roleFilter = presentation?.filter ?? 'all'
  const search = filter.trim().toLowerCase()
  const visible = useMemo(
    () =>
      rows.filter((row) => {
        if (search && !row.displayName.toLowerCase().includes(search)) return false
        if (roleFilter === 'all') return true
        const p = row as ChatRollParticipant
        if (roleFilter === 'eligible') return p.isEligibleForRoll !== false
        if (roleFilter === 'inactive') return p.isEligibleForRoll === false
        return p.roleIds.includes(roleFilter)
      }),
    [rows, search, roleFilter],
  )
  const scroller = useRef<HTMLDivElement>(null)
  const virtual = visible.length > 60
  const keyForRow = useCallback((index: number) => visible[index].id, [visible])
  const list = useVirtualizer({
    enabled: virtual,
    count: visible.length,
    getScrollElement: () => scroller.current,
    estimateSize: () => (compact ? 38 : 60),
    overscan: 6,
    getItemKey: keyForRow,
  })
  useEffect(() => {
    if (scroller.current) scroller.current.scrollTop = 0
  }, [search, roleFilter])
  useEffect(() => {
    list.measure()
  }, [compact, list])

  const showParticipantSectionLabels =
    !search &&
    roleFilter === 'all' &&
    isRowInactive &&
    activeSectionLabel &&
    inactiveSectionLabel &&
    rows.length > 1 &&
    !isRowInactive(rows[0]) &&
    isRowInactive(rows[rows.length - 1])

  const sectionCaptionSx = { m: 0, fontWeight: 600 }

  return (
    <WorkspaceListCard className="cr-panel" elevation={0} sx={chatRollSessionWorkspaceCardSx}>
      <WorkspaceListCardContent>
        <ChatRollPanelHeader
          title={title}
          icon={icon}
          action={
            <Stack direction="row">
              {searchable && (
                <Tooltip title={t('chatRoll.compact')}>
                  <IconButton
                    aria-label={t('chatRoll.compact')}
                    aria-pressed={compact}
                    color={compact ? 'primary' : 'default'}
                    onClick={() => onPresentation?.({ compact: !compact })}
                  >
                    <DensitySmallRounded sx={{ fontSize: 18 }} />
                  </IconButton>
                </Tooltip>
              )}
              <Tooltip title={t('common.clearAll')}>
                <span>
                  <IconButton
                    aria-label={`${t('common.clearAll')} · ${title}`}
                    onClick={() => setConfirm(true)}
                    disabled={rows.length === 0 || readOnly || clearing}
                  >
                    <DeleteSweepOutlined fontSize="small" />
                  </IconButton>
                </span>
              </Tooltip>
            </Stack>
          }
        />
        <Dialog
          className="cr-dialog"
          open={confirm}
          onClose={() => setConfirm(false)}
          aria-labelledby={searchable ? 'clear-participants' : 'clear-winners'}
        >
          <DialogTitle id={searchable ? 'clear-participants' : 'clear-winners'}>
            {clearTitle}
          </DialogTitle>
          <DialogContent>
            <Typography variant="body2" color="text.secondary">
              {title} · {t('chatRoll.clearWarning')}
            </Typography>
          </DialogContent>
          <DialogActions>
            <Button autoFocus onClick={() => setConfirm(false)}>
              {t('common.cancel')}
            </Button>
            <Button
              variant="contained"
              color="error"
              disabled={clearing || readOnly || !rows.length}
              onClick={() => {
                setConfirm(false)
                onClearAll()
              }}
            >
              {t('common.clearAll')}
            </Button>
          </DialogActions>
        </Dialog>
        {searchable && (rows.length > 0 || filter) && (
          <Stack className="cr-find" direction="row" spacing={1}>
            <TextField
              size="small"
              type="search"
              value={filter}
              onChange={(event) => setFilter(event.target.value)}
              placeholder={t('chatRoll.findParticipant')}
              slotProps={{
                input: {
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchRounded fontSize="small" />
                    </InputAdornment>
                  ),
                },
                htmlInput: { 'aria-label': t('chatRoll.findParticipant') },
              }}
              sx={{ flex: 1, minWidth: 0 }}
            />
            <Select
              size="small"
              value={roleFilter}
              inputProps={{ 'aria-label': t('chatRoll.roleFilter') }}
              MenuProps={{ slotProps: { paper: { className: 'cr-menu' } } }}
              onChange={(event) =>
                onPresentation?.({ filter: event.target.value as RollPresentation['filter'] })
              }
            >
              <MenuItem value="all">{t('chatRoll.everyone')}</MenuItem>
              <MenuItem value="eligible">{t('chatRoll.participantsActiveLabel')}</MenuItem>
              <MenuItem value="inactive">{t('chatRoll.participantsInactiveLabel')}</MenuItem>
              {getChatRollRoleMeta(t).map((role) => (
                <MenuItem key={role.id} value={role.id}>
                  {role.label}
                </MenuItem>
              ))}
            </Select>
          </Stack>
        )}
        {visible.length === 0 ? (
          <EmptyListText
            variant="body2"
            color="textSecondary"
            sx={{ my: 'auto', p: 2, textAlign: 'center' }}
          >
            {search || roleFilter !== 'all' ? t('chatRoll.noMatches') : emptyLabel}
          </EmptyListText>
        ) : (
          <ListRowsStack ref={scroller} className="cr-rows" sx={{ gap: 0 }}>
            <div
              style={
                virtual
                  ? { height: list.getTotalSize(), position: 'relative', flexShrink: 0 }
                  : undefined
              }
            >
              {(virtual
                ? list.getVirtualItems()
                : visible.map((_, index) => ({ index, start: 0 }))
              ).map(({ index, start }) => {
                const row = visible[index]
                const inactive = isRowInactive?.(row) ?? false
                const showInactiveDivider =
                  !search &&
                  inactive &&
                  index > 0 &&
                  !(isRowInactive?.(visible[index - 1]) ?? false)
                const sectionKey = getRowSectionKey?.(row)
                const prevSectionKey =
                  index > 0 ? getRowSectionKey?.(visible[index - 1]) : undefined
                const showGenericSectionHeader =
                  Boolean(getRowSectionKey && sectionLabels && sectionKey) &&
                  (index === 0 || sectionKey !== prevSectionKey)

                return (
                  <div
                    key={row.id}
                    data-index={index}
                    ref={virtual ? list.measureElement : undefined}
                    style={
                      virtual
                        ? {
                            position: 'absolute',
                            top: 0,
                            width: '100%',
                            transform: 'translateY(' + start + 'px)',
                          }
                        : undefined
                    }
                  >
                    {index === 0 && !inactive && showParticipantSectionLabels ? (
                      <Typography
                        variant="caption"
                        color="textSecondary"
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
                            color="textSecondary"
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
                      <Stack spacing={0.5} sx={{ pt: index > 0 ? 0.5 : 0, pb: 0.25 }}>
                        {index > 0 ? <Divider /> : null}
                        <Typography
                          variant="caption"
                          color="textSecondary"
                          component="p"
                          sx={sectionCaptionSx}
                        >
                          {sectionLabels![sectionKey!]}
                        </Typography>
                      </Stack>
                    ) : null}
                    <ListRowStack
                      className="cr-row"
                      data-compact={compact}
                      data-inactive={inactive}
                      sx={{
                        ...(searchable &&
                          !search &&
                          !virtual &&
                          !initialIds.has(row.id) && {
                            animation: 'roll-arrival 1.4s ease-out',
                          }),
                        ...(compact && {
                          px: 0.75,
                          py: 0,
                          borderColor: 'transparent',
                          bgcolor: 'transparent',
                          '& .MuiChip-root': { height: 20 },
                        }),
                        ...(resolveRowBorderColor
                          ? { borderColor: resolveRowBorderColor(row) }
                          : {}),
                        ...(inactive ? { opacity: 0.45 } : {}),
                      }}
                    >
                      {!compact && <RollAvatar name={row.displayName} />}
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
                            <DeleteIcon sx={{ color: 'text.secondary', fontSize: 18 }} />
                          </IconButton>
                        </span>
                      </Tooltip>
                    </ListRowStack>
                  </div>
                )
              })}
            </div>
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
    refetch,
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
    record ? `${t('chatRoll.historyCardIndex', { index: record.id })} ${record.title}` : null,
  )

  if (isLoading) {
    return <ChatRollSessionLoadingState />
  }

  if (!record || !session || accountId === undefined) {
    return (
      <ChatRollSessionErrorState
        retry={isValidId ? () => void refetch() : undefined}
        message={error ?? t('chatRoll.sessionNotFound')}
      />
    )
  }

  return (
    <ChatRollSessionWorkspace
      key={chatRollId}
      accountId={accountId}
      chatRollId={chatRollId}
      record={record}
      participants={session.participants}
      wins={session.wins}
      refreshError={error}
      retry={() => void refetch()}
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
  refreshError: string | null
  retry: () => void
  envelope?: EntitlementEnvelope
}

function ChatRollSessionWorkspace(props: ChatRollSessionWorkspaceProps) {
  const { t } = useTranslation()
  const theme = useTheme()
  const { showError, showSuccess } = useNotification()

  const [archiveSessionDialogOpen, setArchiveSessionDialogOpen] = useState(false)
  const [editSessionDialogOpen, setEditSessionDialogOpen] = useState(false)
  const [rollRevealOpen, setRollRevealOpen] = useState(false)
  const [batch, setBatch] = useState<ChatRollWin[]>([])

  const { record, participants, wins, accountId, chatRollId, envelope } = props
  const readOnly = isChatRollReadOnly(record)

  const participantsForDisplay = useMemo(
    () =>
      sortChatRollParticipantsForDisplay(
        participants.map((p) =>
          p.isEligibleForRoll !== false &&
          !p.roleIds.some((role) => record.roleSettings[role]?.enabled)
            ? { ...p, isEligibleForRoll: false }
            : p,
        ),
      ),
    [participants, record.roleSettings],
  )
  const eligible = useMemo(
    () => participantsForDisplay.filter((p) => p.isEligibleForRoll !== false),
    [participantsForDisplay],
  )
  const eligibleParticipantCount = eligible.length

  const byParticipant = useMemo(
    () => new Map(participantsForDisplay.map((p) => [p.id, p])),
    [participantsForDisplay],
  )
  const isParticipantInactive = (participantId: number) =>
    byParticipant.get(participantId)?.isEligibleForRoll === false
  const byWin = useMemo(() => new Map(wins.map((w) => [w.id, w])), [wins])
  const winnerIds = useMemo(() => {
    const ids = new Map<string, number>()
    for (const win of wins) {
      const id = byParticipant.get(win.participantId)?.providerUserId
      const time = Date.parse(win.createdAt)
      if (id && time < (ids.get(id) ?? Infinity)) ids.set(id, time)
    }
    return ids
  }, [byParticipant, wins])

  const participantActiveCount = eligibleParticipantCount
  const participantInactiveCount = useMemo(
    () => participantsForDisplay.length - participantActiveCount,
    [participantsForDisplay, participantActiveCount],
  )

  const winsForDisplay = useMemo(() => sortChatRollWinsForDisplay(wins), [wins])

  const winnerSectionCounts = useMemo(() => {
    const counts = { confirmed: 0, pending: 0, no_response: 0 }
    for (const win of winsForDisplay) {
      counts[getChatRollWinSectionKey(win.responseStatus)] += 1
    }
    return counts
  }, [winsForDisplay])

  const winnerSectionLabels = useMemo(
    () => ({
      confirmed: t(
        record.hidePeopleCounts
          ? 'chatRoll.winnersSectionConfirmed'
          : 'chatRoll.winnersSectionConfirmedWithCount',
        {
          count: winnerSectionCounts.confirmed,
        },
      ),
      pending: t(
        record.hidePeopleCounts
          ? 'chatRoll.winnersSectionAwaiting'
          : 'chatRoll.winnersSectionAwaitingWithCount',
        {
          count: winnerSectionCounts.pending,
        },
      ),
      no_response: t(
        record.hidePeopleCounts
          ? 'chatRoll.winnersSectionNoResponse'
          : 'chatRoll.winnersSectionNoResponseWithCount',
        {
          count: winnerSectionCounts.no_response,
        },
      ),
    }),
    [t, winnerSectionCounts, record.hidePeopleCounts],
  )

  const canMutate = canMutateWithEntitlements(envelope)

  const settingsSaveMutation = usePatchChatRollSession(accountId, chatRollId)
  const sessionPatchMutation = usePatchChatRollSession(accountId, chatRollId)
  const goLiveMutation = useGoLiveChatRollSession(accountId, chatRollId)
  const liveActionPending = goLiveMutation.isPending
  const rollMutation = useRollChatRoll(accountId, chatRollId)
  const deleteParticipantMutation = useDeleteChatRollParticipant(accountId, chatRollId)
  const deleteAllParticipantsMutation = useDeleteAllChatRollParticipants(accountId, chatRollId)
  const deleteWinMutation = useDeleteChatRollWin(accountId, chatRollId)
  const deleteAllWinsMutation = useDeleteAllChatRollWins(accountId, chatRollId)

  const roleMeta = useMemo(() => getChatRollRoleMeta(t), [t])

  const syncedBatch = useMemo(() => batch.map((w) => byWin.get(w.id) ?? w), [batch, byWin])

  const [entries, setEntries] = useState<ChatRollParticipant[]>([])
  const rolling = useRef(false)
  const [confirmReset, setConfirmReset] = useState(false)
  const [saveError, setSaveError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)
  const { draft, base, isDirty, resetDraft, updateDraft } = useChatRollSessionSettingsDraft(
    record,
    settingsSaveMutation.isPending,
  )
  const presentation = draft.presentation
  const count = presentation.winnerCount ?? 1
  const enough = eligibleParticipantCount >= Math.max(2, count)
  function changePresentation(update: RollPresentation) {
    updateDraft((current) => ({
      ...current,
      presentation: { ...current.presentation, ...update },
    }))
  }
  const winsConfirmBaselineReadyRef = useRef(false)
  const confirmedWinSoundPlayedRef = useRef<Set<number>>(new Set())

  useEffect(() => attachChatRollAudioUnlock(), [])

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
        if (presentation.sound !== false) chatRollAudio.playWinnerConfirmed()
      }
    }
  }, [wins, presentation.sound])

  const shouldBlockNavigation = isDirty && !readOnly && canMutate
  const blocker = useBlocker(shouldBlockNavigation)

  function patchSession(body: Parameters<typeof sessionPatchMutation.mutate>[0]) {
    if (readOnly) {
      return
    }

    sessionPatchMutation.mutate(
      { ...body, settings_version: record.settingsVersion },
      {
        onError: (patchError) => {
          showError(
            patchError instanceof Error
              ? patchError.message
              : t('chatRoll.couldNotSaveSettings'),
          )
        },
      },
    )
  }

  function handleCopyWinnerNick(displayName: string) {
    void navigator.clipboard
      .writeText(displayName)
      .then(() => showSuccess(t('chatRoll.winnerNickCopied')))
      .catch(() => showError(t('chatRoll.couldNotCopyWinnerNick')))
  }

  function handleSaveSettings(close = false, reset = false) {
    if (readOnly || !canMutate || settingsSaveMutation.isPending) return
    const changes = reset ? { reset_settings: true } : buildChatRollSettingsPatch(base, draft)
    if (!Object.keys(changes).length) {
      resetDraft()
      if (close) setSettingsExpanded(false)
      return
    }
    const settings_version = (reset ? record : base).settingsVersion
    setSaveError(null)
    settingsSaveMutation.mutate(
      { ...changes, settings_version },
      {
        onSuccess: (result) => {
          resetDraft(reset ? undefined : draft, result)
          if (close) setSettingsExpanded(false)
          if (close) showSuccess(t('chatRoll.settingsSaved'))
        },
        onError: (err) => {
          const message = err.message || t('chatRoll.couldNotSaveSettings')
          setSaveError(message)
        },
      },
    )
  }

  function handleStayOnPage() {
    if (blocker.state === 'blocked') {
      blocker.reset()
    }
  }

  function handleLeavePage() {
    resetDraft()
    if (blocker.state === 'blocked') {
      blocker.proceed()
    }
  }

  function handleRoll() {
    if (rolling.current || !canRoll) return
    rolling.current = true
    if (onlyPresentation && canSaveSettings && !saveError) handleSaveSettings()
    void chatRollAudio.unlock()
    const snapshot = eligible
    rollMutation.mutate(count, {
      onSuccess: (result) => {
        setEntries(snapshot)
        setBatch(result)
        setRollRevealOpen(true)
        setSuccess(true)
      },
      onError: (err) => showError(err.message || t('chatRoll.noEligibleParticipants')),
      onSettled: () => {
        rolling.current = false
      },
    })
  }

  function handleRollRevealClose() {
    if (rolling.current) return
    setEntries([])
    setRollRevealOpen(false)
    setBatch([])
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
      <ParticipantExtraStack className="cr-tags">
        {participant.roleIds.map((roleId) => (
          <RoleTagChip
            sx={{
              color: {
                vip: colors.widget.lilac,
                moderator: colors.widget.turquoise,
                og: colors.widget.apricot,
                paid_subscriber: colors.widget.rose,
                viewer: colors.neutral[300],
              }[roleId],
            }}
            key={roleId}
            label={getChatRollRoleChipLabel(t, roleId)}
            size="small"
          />
        ))}
        <CoefficientChip label={formatCoefficient(coefficient)} size="small" />
      </ParticipantExtraStack>
    )
  }

  const [settingsExpanded, setSettingsExpanded] = useState(false)
  const [keyboardSettings, setKeyboardSettings] = useState(false)
  const kickChatExpanded = presentation.chatVisible !== false
  const toggleFocus = useRef(false)
  const toggleChat = (expanded: boolean) => {
    toggleFocus.current = true
    changePresentation({ chatVisible: expanded })
  }
  const focusChatToggle = (node: HTMLButtonElement | null) => {
    if (node && toggleFocus.current) {
      node.focus({ preventScroll: true })
      toggleFocus.current = false
    }
  }

  const settingsDisabled = readOnly || !canMutate || confirmReset
  const winnerResponseSecondsError = !validateChatRollSettingsDraftWinnerResponseSeconds(draft)
    ? t('chatRoll.winnerResponseSecondsOutOfRange')
    : null
  const canSaveDraft =
    validateChatRollSettingsDraftKeyword(draft) &&
    validateChatRollSettingsDraftWinnerResponseSeconds(draft) &&
    validateChatRollSettingsDraftRoleWeights(draft)
  const canSaveSettings =
    isDirty && canSaveDraft && !settingsSaveMutation.isPending && !readOnly && canMutate

  const onlyPresentation =
    isDirty &&
    Object.keys(buildChatRollSettingsPatch(base, draft)).every(
      (key) => key === 'presentation',
    ) &&
    canSaveDraft
  const canRoll =
    canMutate &&
    !readOnly &&
    !props.refreshError &&
    enough &&
    !rollMutation.isPending &&
    (onlyPresentation || (!isDirty && !settingsSaveMutation.isPending)) &&
    !sessionPatchMutation.isPending
  const autoSave = useEffectEvent(() => handleSaveSettings())
  useEffect(() => {
    if (!canSaveSettings || saveError || confirmReset || sessionPatchMutation.isPending) return
    const id = setTimeout(autoSave, 850)
    return () => clearTimeout(id)
  }, [draft, canSaveSettings, saveError, confirmReset, sessionPatchMutation.isPending])
  useEffect(() => {
    if (!shouldBlockNavigation) return
    function warn(e: BeforeUnloadEvent) {
      e.preventDefault()
      e.returnValue = true
    }
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [shouldBlockNavigation])
  useEffect(() => {
    if (!success || rollRevealOpen) return
    const id = setTimeout(() => setSuccess(false), 1300)
    return () => clearTimeout(id)
  }, [success, rollRevealOpen])
  return (
    <ModulePageShell moduleId="chat-roll" spacing={0} sx={chatRollSessionPageShellSx(theme)}>
      <ModulePageSections
        className="cr-workspace"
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
                    formatChatRollLiveSessionHint(t, updated.isAcceptingParticipants),
                  ),
                onError: (error) =>
                  showError(
                    error instanceof Error ? error.message : t('chatRoll.couldNotGoLive'),
                  ),
              })
            }}
            liveActionPending={liveActionPending}
            centerAction={
              !readOnly ? (
                <>
                  <RollKeywordEditor
                    value={record.keyword}
                    version={record.settingsVersion}
                    disabled={
                      isDirty ||
                      !canMutate ||
                      sessionPatchMutation.isPending ||
                      rollMutation.isPending
                    }
                    onSave={async (keyword, settings_version) => {
                      try {
                        await sessionPatchMutation.mutateAsync({ keyword, settings_version })
                      } catch (err) {
                        showError(
                          err instanceof Error
                            ? err.message
                            : t('chatRoll.couldNotSaveSettings'),
                        )
                        throw err
                      }
                    }}
                  />
                  <RollButton
                    className="cr-pick"
                    data-success={success}
                    variant="contained"
                    size="medium"
                    color="primary"
                    aria-busy={rollMutation.isPending}
                    startIcon={
                      rollMutation.isPending ? (
                        <CircularProgress color="inherit" size={18} />
                      ) : success ? (
                        <CheckRounded />
                      ) : (
                        <ShuffleRounded />
                      )
                    }
                    onClick={handleRoll}
                    disabled={!canRoll || rollRevealOpen}
                  >
                    {t(
                      rollMutation.isPending
                        ? 'chatRoll.rollingNow'
                        : success
                          ? count > 1
                            ? 'chatRoll.manySelected'
                            : 'chatRoll.selected'
                          : count > 1
                            ? 'chatRoll.drawMany'
                            : 'chatRoll.roll',
                    )}
                  </RollButton>
                  <WinnerCount
                    count={count}
                    maximum={eligibleParticipantCount}
                    disabled={!canMutate || rollMutation.isPending}
                    onChange={(winnerCount) => {
                      setSuccess(false)
                      changePresentation({ winnerCount })
                    }}
                  />
                  {!enough && (
                    <small>
                      {t(
                        eligibleParticipantCount <= 1
                          ? 'chatRoll.needTwo'
                          : 'chatRoll.drawLimit',
                      )}
                    </small>
                  )}
                </>
              ) : undefined
            }
            primaryActions={
              <>
                {!kickChatExpanded && (
                  <Tooltip title={t('chatRoll.expandKickChatPanel')}>
                    <IconButton
                      aria-label={t('chatRoll.expandKickChatPanel')}
                      ref={focusChatToggle}
                      sx={{ display: { xs: 'none', lg: 'inline-flex' } }}
                      onClick={() => toggleChat(true)}
                    >
                      <ChatBubbleOutlineRounded fontSize="small" />
                    </IconButton>
                  </Tooltip>
                )}
                <Badge color="warning" variant="dot" invisible={!isDirty}>
                  <Button
                    variant="outlined"
                    size="small"
                    startIcon={<TuneRounded />}
                    aria-haspopup="dialog"
                    aria-expanded={settingsExpanded}
                    title={isDirty ? t('chatRoll.settingsUnsaved') : undefined}
                    onClick={(event) => {
                      setKeyboardSettings(event.detail === 0)
                      setSettingsExpanded(true)
                    }}
                  >
                    {t('chatRoll.settingsTitle')}
                  </Button>
                </Badge>
                {!readOnly ? (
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
                    disabled={isDirty || sessionPatchMutation.isPending || !canMutate}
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
                ) : null}
              </>
            }
          />
        </ModulePageSectionChrome>

        {saveError && !settingsExpanded && (
          <Stack
            role="alert"
            direction="row"
            sx={{ alignItems: 'center', color: 'warning.main' }}
          >
            {saveError}
            <Button onClick={() => setSettingsExpanded(true)}>
              {t('chatRoll.settingsTitle')}
            </Button>
          </Stack>
        )}
        {props.refreshError && (
          <Stack
            direction="row"
            role="alert"
            sx={{ alignItems: 'center', color: 'warning.main' }}
          >
            {props.refreshError}
            <Button onClick={props.retry}>{t('chatRoll.retryLoading')}</Button>
          </Stack>
        )}
        {isOverLimit(envelope) ? (
          <ModulePageSectionChrome>
            <SessionEntitlementNoticesSection envelope={envelope} module="chatRoll" />
          </ModulePageSectionChrome>
        ) : null}

        <ChatRollSessionSettingsChrome
          open={settingsExpanded}
          keyboard={keyboardSettings}
          readOnly={readOnly || !canMutate}
          isDirty={isDirty}
          canSave={canSaveSettings}
          isSaving={settingsSaveMutation.isPending}
          error={saveError}
          saved={settingsSaveMutation.isSuccess}
          onReset={() => setConfirmReset(true)}
          onDiscard={() => {
            resetDraft()
            setSaveError(null)
          }}
          onSave={() => handleSaveSettings(true)}
          onCollapse={() => setSettingsExpanded(false)}
        >
          <ChatRollSessionSettingsLeftPanel
            draft={draft}
            onToggle={(key, enabled) =>
              key === 'replyInChat'
                ? updateDraft((prev) => ({ ...prev, replyInChat: enabled }))
                : changePresentation({ [key]: enabled })
            }
            keywordError={draft.keyword.trim() ? null : t('chatRoll.keywordRequired')}
            winnerResponseSecondsError={winnerResponseSecondsError}
            settingsDisabled={settingsDisabled}
            onKeywordChange={(value) => {
              updateDraft((current) => ({ ...current, keyword: value }))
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
                winnerResponseSeconds: parseWinnerResponseSecondsDraftInput(raw),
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
              updateDraft((current) => updateRoleWeightInDraft(current, roleId, raw))
            }
          />
        </ChatRollSessionSettingsChrome>

        <Dialog
          className="cr-dialog"
          open={confirmReset}
          onClose={() => setConfirmReset(false)}
          aria-labelledby="cr-reset"
        >
          <DialogTitle id="cr-reset">{t('chatRoll.resetTitle')}</DialogTitle>
          <DialogContent>{t('chatRoll.resetBody')}</DialogContent>
          <DialogActions>
            <Button autoFocus onClick={() => setConfirmReset(false)}>
              {t('common.cancel')}
            </Button>
            <Button
              color="error"
              variant="contained"
              onClick={() => {
                setConfirmReset(false)

                handleSaveSettings(false, true)
              }}
            >
              {t('chatRoll.resetDraw')}
            </Button>
          </DialogActions>
        </Dialog>
        <ChatRollPanels
          presentation={presentation}
          onChange={changePresentation}
          chatVisible={kickChatExpanded}
          chat={
            <ChatRollKickChatSection
              rollId={chatRollId}
              accountId={accountId}
              keyword={record.keyword}
              winnerIds={winnerIds}
              toggleRef={focusChatToggle}
              onCollapse={() => toggleChat(false)}
            />
          }
          participants={
            <NameListCard
              searchable
              presentation={presentation}
              onPresentation={changePresentation}
              clearTitle={t('chatRoll.clearParticipants')}
              clearing={deleteAllParticipantsMutation.isPending}
              title={t(
                record.hidePeopleCounts
                  ? 'chatRoll.participantsTitle'
                  : 'chatRoll.participantsTitleWithCount',
                {
                  count: participantsForDisplay.length,
                },
              )}
              icon={<GroupIcon fontSize="small" color="success" />}
              emptyLabel={t('chatRoll.noParticipants')}
              removeAriaLabel={t('chatRoll.removeParticipant')}
              rows={participantsForDisplay}
              isRowInactive={(row) => isParticipantInactive(row.id)}
              activeSectionLabel={t(
                record.hidePeopleCounts
                  ? 'chatRoll.participantsActiveLabel'
                  : 'chatRoll.participantsActiveLabelWithCount',
                {
                  count: participantActiveCount,
                },
              )}
              inactiveSectionLabel={t(
                record.hidePeopleCounts
                  ? 'chatRoll.participantsInactiveLabel'
                  : 'chatRoll.participantsInactiveLabelWithCount',
                {
                  count: participantInactiveCount,
                },
              )}
              renderRowExtra={(row) => renderParticipantExtra(byParticipant.get(row.id)!)}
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
          }
          winners={
            <NameListCard
              title={t(
                record.hidePeopleCounts
                  ? 'chatRoll.winnersTitle'
                  : 'chatRoll.winnersTitleWithCount',
                { count: wins.length },
              )}
              icon={<EmojiEventsIcon fontSize="small" color="warning" />}
              emptyLabel={t('chatRoll.noWinners')}
              removeAriaLabel={t('chatRoll.removeWinner')}
              clearing={deleteAllWinsMutation.isPending}
              clearTitle={t('chatRoll.clearWins')}
              rows={winsForDisplay}
              getRowSectionKey={(row) => {
                const win = byWin.get(row.id)
                return win ? getChatRollWinSectionKey(win.responseStatus) : 'confirmed'
              }}
              sectionLabels={winnerSectionLabels}
              renderRowSubtitle={(row) => {
                const win = byWin.get(row.id)
                if (!win) {
                  return null
                }
                const timeLabel = formatTime(win.createdAt)
                return (
                  <Tooltip title={<ChatRollWinnerNickTooltipContent win={win} />} arrow>
                    <ListRowMetaTooltipWrap>
                      <ListRowMeta variant="caption" color="textSecondary" noWrap>
                        <time dateTime={win.createdAt}>{timeLabel}</time>
                      </ListRowMeta>
                    </ListRowMetaTooltipWrap>
                  </Tooltip>
                )
              }}
              renderRowExtra={(row) => {
                const win = byWin.get(row.id)
                return win ? <ChatRollWinResponseChip win={win} /> : null
              }}
              readOnly={readOnly}
              copyRowTooltip={t('table.copyNickname')}
              onCopyRow={(row) => handleCopyWinnerNick(row.displayName)}
              resolveRowBorderColor={(row) => {
                const win = byWin.get(row.id)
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
          }
        />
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
        open={blocker.state === 'blocked'}
        onStay={handleStayOnPage}
        onLeave={handleLeavePage}
      />

      {rollRevealOpen && syncedBatch.length > 0 && (
        <ChatRollRollRevealOverlay
          key={syncedBatch[0].id}
          batch={syncedBatch}
          entries={entries}
          accountId={accountId}
          animateReveal={presentation.animate !== false}
          sound={presentation.sound !== false}
          canRoll={canRoll}
          busy={rollMutation.isPending}
          onReroll={handleRoll}
          onCopy={handleCopyWinnerNick}
          showWinnerResponseInReveal={record.showWinnerResponseInReveal}
          onClose={handleRollRevealClose}
        />
      )}
    </ModulePageShell>
  )
}
