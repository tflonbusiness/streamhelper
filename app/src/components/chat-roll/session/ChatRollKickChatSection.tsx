import { nicknameColor } from './nickname-color'
import { chatRollKeys } from '@/queries/keys'
import {
  DownGlyph as ArrowDownwardRounded,
  ChatGlyph as ChatBubbleOutlineRounded,
  HideGlyph as VisibilityOffOutlined,
} from '@/components/Icons'
import { useEffect, useLayoutEffect, useRef, useState, type Ref } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { Box, Button, IconButton, Skeleton, Stack, Tooltip, Typography } from '@mui/material'
import { useTranslation } from 'react-i18next'
import {
  fetchKickChat,
  KickChannelNotFoundError,
  type KickChatMessage,
} from '@/api/kick-channel'
import {
  RollKeyword,
  WorkspaceListCard,
  WorkspaceListCardContent,
  WorkspaceSectionScrollBody,
} from '@/components/chat-roll/chatRollPageStyles'
import { formatTime } from '@/lib/format-date-time'
import { ChatRollPanelHeader } from './ChatRollPanelHeader'
import { chatRollSessionWorkspaceCardSx } from './chat-roll-session-workspace-layout'

function ChatFeed({
  messages,
  keyword,
  winnerIds,
}: {
  messages: KickChatMessage[]
  keyword: string
  winnerIds: Map<string, number>
}) {
  const { t } = useTranslation()
  const feed = useRef<HTMLDivElement>(null)
  const lastSize = useRef({ width: 0, height: 0 })
  const [following, setFollowing] = useState(true)
  const latest = messages[messages.length - 1]?.id
  const command = keyword.trim().toLowerCase()

  useLayoutEffect(() => {
    const node = feed.current
    if (!node || !following) return
    const scrollToLatest = () => {
      lastSize.current = { width: node.clientWidth, height: node.clientHeight }
      node.scrollTop = node.scrollHeight
    }
    scrollToLatest()
    const observer = new ResizeObserver(scrollToLatest)
    observer.observe(node)
    return () => observer.disconnect()
  }, [latest, following])

  return (
    <Box sx={{ position: 'relative', display: 'flex', flex: 1, minHeight: 0 }}>
      <WorkspaceSectionScrollBody
        ref={feed}
        role="log"
        aria-label={t('chatRoll.kickChatTitle')}
        tabIndex={0}
        onScroll={({ currentTarget: el }) => {
          // A layout change may fire scroll before ResizeObserver restores the bottom.
          const { width, height } = lastSize.current
          if (following && (width !== el.clientWidth || height !== el.clientHeight)) return
          setFollowing(el.scrollHeight - el.scrollTop - el.clientHeight < 28)
        }}
        sx={{ overscrollBehavior: 'contain', pr: 1 }}
      >
        {messages.map((message) => {
          const content = message.content.trim()
          const isWinner =
            Date.parse(message.receivedAt) >= (winnerIds.get(message.senderId) ?? Infinity)
          return (
            <Typography
              key={message.id}
              component="div"
              variant="body2"
              sx={{
                mb: 1.5,
                lineHeight: 1.55,
                overflowWrap: 'anywhere',
                ...(isWinner && {
                  bgcolor: 'rgba(255,186,101,0.09)',
                  borderLeft: 2,
                  borderColor: 'warning.main',
                  p: 1,
                  borderRadius: '6px',
                }),
              }}
            >
              <Typography
                component="time"
                dateTime={message.receivedAt}
                variant="caption"
                sx={{ color: 'text.secondary', mr: 1, fontVariantNumeric: 'tabular-nums' }}
              >
                {formatTime(message.receivedAt)}
              </Typography>
              {isWinner && (
                <Typography variant="caption" sx={{ color: 'warning.main', mr: 1 }}>
                  {t('chatRoll.winnerMessage')}
                </Typography>
              )}
              <Box
                component="bdi"
                style={{ color: nicknameColor(message.senderName ?? message.senderId, message.senderColor) }}
                sx={{
                  fontWeight: 600,
                  mr: 1,
                }}
              >
                {message.senderName || t('chatRoll.chatViewer')}
              </Box>
              {command && content.toLowerCase() === command ? (
                <RollKeyword>{content}</RollKeyword>
              ) : (
                content.replace(/\[emote:\d+:([^\]]+)\]/g, ':$1:')
              )}
            </Typography>
          )
        })}
      </WorkspaceSectionScrollBody>
      {!following && (
        <Button
          size="small"
          variant="contained"
          startIcon={<ArrowDownwardRounded />}
          sx={{
            position: 'absolute',
            bottom: 4,
            left: '50%',
            transform: 'translateX(-50%)',
            whiteSpace: 'nowrap',
          }}
          onClick={() => setFollowing(true)}
        >
          {t('chatRoll.chatLatest')}
        </Button>
      )}
    </Box>
  )
}

export function ChatRollKickChatSection({
  accountId,
  rollId,
  keyword,
  onCollapse,
  toggleRef,
  winnerIds,
}: {
  toggleRef: Ref<HTMLButtonElement>
  winnerIds: Map<string, number>
  accountId: number
  rollId: number
  keyword: string
  onCollapse: () => void
}) {
  const { t } = useTranslation()
  const { data, dataUpdatedAt, isLoading, error, refetch } = useQuery({
    refetchOnMount: 'always',
    queryKey: ['kick-chat', accountId, rollId],
    queryFn: () => fetchKickChat(accountId, rollId),
    refetchInterval: (query) => (query.state.error ? 4000 : 700),
    retry: false,
  })
  const client = useQueryClient()
  // A poll can contain several messages. A later ordinary message must not
  // hide a registration or force a refresh of the three session endpoints.
  const command = keyword.trim().toLowerCase()
  const latestId = data?.messages.findLast((message) =>
    (command && message.content.trim().toLowerCase() === command) ||
    (winnerIds.has(message.senderId) &&
      Date.parse(message.receivedAt) >= winnerIds.get(message.senderId)!),
  )?.id
  // The event is persisted before intake. Give it a short head start, then
  // refresh the authoritative list without cancelling a poll already running.
  useEffect(() => {
    if (!latestId) return
    const handle = window.setTimeout(
      () =>
        void client.invalidateQueries(
          { queryKey: chatRollKeys.session(accountId, rollId) },
          { cancelRefetch: false },
        ),
      120,
    )
    return () => window.clearTimeout(handle)
  }, [latestId, client, accountId, rollId])
  const disconnected = error instanceof KickChannelNotFoundError
  const last = data?.messages.at(-1)?.receivedAt
  const recent = !!last && Math.abs(dataUpdatedAt - Date.parse(last)) < 60_000
  const status = error
    ? t('chatRoll.chatUnavailableShort')
    : data?.isMock
      ? t('chatRoll.chatDemo')
      : recent
        ? t('chatRoll.chatLive')
        : t('chatRoll.chatSilent')
  const [diagnostics, setDiagnostics] = useState(false)
  return (
    <WorkspaceListCard className="cr-panel" elevation={0} sx={chatRollSessionWorkspaceCardSx}>
      <WorkspaceListCardContent>
        <ChatRollPanelHeader
          title={t('chatRoll.kickChatTitle')}
          icon={<ChatBubbleOutlineRounded color="primary" fontSize="small" />}
          detail={data?.slug && `@${data.slug}`}
          action={
            <Tooltip title={t('chatRoll.collapseKickChatPanel')}>
              <IconButton
                ref={toggleRef}
                sx={{ display: { xs: 'none', lg: 'inline-flex' } }}
                onClick={onCollapse}
                aria-label={t('chatRoll.collapseKickChatPanel')}
              >
                <VisibilityOffOutlined sx={{ fontSize: 18 }} />
              </IconButton>
            </Tooltip>
          }
        />
        {!isLoading && !disconnected && (
          <Box sx={{ mb: 1.5, maxHeight: '46%', overflowY: 'auto' }}>
            <Button
              size="small"
              aria-expanded={diagnostics}
              aria-label={`${t('chatRoll.diagnostics')} · ${status}`}
              onClick={() => setDiagnostics(!diagnostics)}
              sx={{
                width: '100%',
                justifyContent: 'flex-start',
                color: 'text.secondary',
                gap: 1,
                flexWrap: 'wrap',
                textAlign: 'left',
                '&.MuiButton-sizeSmall': { px: 0.75, fontSize: 12 },
                bgcolor: 'action.hover',
              }}
            >
              <Box
                component="span"
                sx={{
                  width: 7,
                  height: 7,
                  borderRadius: '50%',
                  bgcolor: error
                    ? 'error.main'
                    : recent && !data?.isMock
                      ? 'success.main'
                      : 'warning.main',
                }}
              />
              {status}
              {last && !error && (
                <Box component="span" sx={{ ml: 'auto' }}>
                  {t('chatRoll.lastMessage', { time: formatTime(last) })}
                </Box>
              )}
            </Button>
            {diagnostics && !disconnected && (
              <Box sx={{ mt: 1 }}>
                <Typography variant="body2" color="text.secondary">
                  {data?.isMock ? t('chatRoll.chatMock') : t('chatRoll.chatCheck')}
                </Typography>
                {!error && (
                  <Button size="small" onClick={() => void refetch()}>
                    {t('chatRoll.chatRetry')}
                  </Button>
                )}
              </Box>
            )}
          </Box>
        )}
        {isLoading ? (
          <Skeleton variant="rounded" height={72} />
        ) : !error && data?.messages.length ? (
          <ChatFeed messages={data.messages} keyword={keyword} winnerIds={winnerIds} />
        ) : (
          <Stack
            spacing={1}
            sx={{ alignItems: 'center', my: 'auto', p: 2, textAlign: 'center' }}
          >
            <Typography variant="body2" color="text.secondary" role="status">
              {disconnected
                ? t('chatRoll.kickChatNotConnectedBody')
                : error
                  ? t('chatRoll.chatUnavailable')
                  : data?.isMock
                    ? t('chatRoll.chatMock')
                    : t('chatRoll.chatWaiting')}
            </Typography>
            {error && (
              <Button onClick={() => void refetch()}>{t('chatRoll.chatRetry')}</Button>
            )}
          </Stack>
        )}
      </WorkspaceListCardContent>
    </WorkspaceListCard>
  )
}
