import {ConfirmGlyph,CloseGlyph,TimerGlyph} from '@/components/Icons'
import { CloseGlyph as CloseRounded, RerollGlyph as ShuffleRounded, CopyGlyph as ContentCopyRounded, ChatGlyph as ChatBubbleOutlineRounded, RefreshGlyph as RefreshRounded } from '@/components/Icons'
import { Button, IconButton, Dialog, CircularProgress, Tooltip } from '@mui/material'
import { useEffect, useMemo, useRef, useState } from 'react'
import {
  animate,
  motion,
  useMotionValue,
  useTransform,
  useReducedMotion,
  LayoutGroup,
  type MotionValue,
} from 'motion/react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import type { ChatRollParticipant, ChatRollWin } from '@/api/chat-roll'
import { fetchKickChat } from '@/api/kick-channel'
import { chatRollKeys } from '@/queries/keys'
import { chatRollAudio } from '@/lib/chat-roll-audio'
import { getChatRollRoleChipLabel } from '@/lib/chat-roll'
import { formatTime } from '@/lib/format-date-time'
import { Nickname, RollAvatar } from './RollAvatar'
import { GroupRollReveal } from './GroupRollReveal'

const stop = 24
const spring = { type: 'spring', stiffness: 365, damping: 31 } as const
const ease = [0.23, 1, 0.32, 1] as const

type Props = {
  batch: ChatRollWin[]
  entries: ChatRollParticipant[]
  accountId: number
  animateReveal: boolean
  sound: boolean
  canRoll: boolean
  busy: boolean
  showWinnerResponseInReveal: boolean
  onClose: () => void
  onReroll: () => void
  onCopy: (name: string) => void
}

function RibbonRow({
  index,
  position,
  person,
}: {
  index: number
  position: MotionValue<number>
  person: Pick<ChatRollParticipant, 'displayName' | 'roleIds'>
}) {
  const { t } = useTranslation()
  const scale = useTransform(
    position,
    [index - 2, index - 1, index, index + 1, index + 2],
    [0.74, 0.84, 1, 0.84, 0.74],
  )
  const opacity = useTransform(
    position,
    [index - 2.8, index - 1, index, index + 1, index + 2.8],
    [0, 0.49, 1, 0.49, 0],
  )
  return (
    <motion.div className="cr-ribbon-row" style={{ top: index * 76, scale, opacity }}>
      <motion.div layoutId={index === stop ? 'avatar' : undefined} transition={spring}>
        <RollAvatar name={person.displayName} />
      </motion.div>
      <div className="cr-identity">
        <motion.b layoutId={index === stop ? 'name' : undefined} transition={spring}>
<Nickname name={person.displayName} />
        </motion.b>
        <span>{person.roleIds.map((id) => getChatRollRoleChipLabel(t, id)).join(' · ')}</span>
      </div>
    </motion.div>
  )
}

function Presence({ win }: { win: ChatRollWin }) {
  const { t } = useTranslation()
  const [now, setNow] = useState(Date.now)
  useEffect(() => {
    if (win.responseStatus !== 'pending') return
    const timer = setInterval(() => setNow(Date.now()), 500)
    return () => clearInterval(timer)
  }, [win.responseStatus])
  const seconds = Math.max(
    0,
    Math.ceil((Date.parse(win.responseDeadlineAt ?? '') - now) / 1000),
  )
  return (
    <span className="cr-presence" data-status={win.responseStatus} role="status">
      {win.responseStatus === 'pending'
        ? seconds
          ? t('chatRoll.winnerAwaitingResponse', { seconds })
          : t('chatRoll.missedReply')
        : t(
            win.responseStatus === 'confirmed'
              ? 'chatRoll.winnerConfirmed'
              : win.responseStatus === 'no_response'
                ? 'chatRoll.winnerNoResponse'
                : 'chatRoll.winnerResponseNotRequired',
          )}
    </span>
  )
}

function WinnerTools({
  props,
  sender,
  win,
}: {
  props: Props
  sender?: string | null
  win: ChatRollWin
}) {
  const { t } = useTranslation()
  const { accountId } = props
  const [show, setShow] = useState(false)
  const client = useQueryClient()
  const [checking, setChecking] = useState(false)
  const messages = useQuery({
    queryKey: ['kick-chat', accountId, win.chatRollId, 'sender', sender],
    queryFn: () => fetchKickChat(accountId, win.chatRollId, sender!),
    enabled: show && !!sender,
    refetchInterval: 3000,
    retry: false,
  })
  async function refresh() {
    setChecking(true)
    try {
      await client.invalidateQueries({
        queryKey: chatRollKeys.session(accountId, win.chatRollId),
      })
    } finally {
      setChecking(false)
    }
  }
  return (
    <>
      <div className="cr-proof">
        <Presence win={win} />
        {win.responseStatus === 'pending' && (
          <Tooltip title={t('chatRoll.checkPresence')}>
            <IconButton
              disabled={checking}
              aria-label={t('chatRoll.checkPresence')}
              onClick={refresh}
            >
              {checking ? <CircularProgress size={18} /> : <RefreshRounded fontSize="small" />}
            </IconButton>
          </Tooltip>
        )}
      </div>
      {props.showWinnerResponseInReveal && win.winnerResponseMessage && !show && (
        <blockquote>{win.winnerResponseMessage}</blockquote>
      )}
      {show && (
        <div className="cr-messages" role="log">
          {messages.isPending ? (
            <CircularProgress size={18} />
          ) : messages.isError ? (
            t('chatRoll.messagesFailed')
          ) : !messages.data.messages.length ? (
            t('chatRoll.noMessages')
          ) : (
            messages.data.messages
              .slice()
              .reverse()
              .map((m) => (
                <div key={m.id}>
                  <time>{formatTime(m.receivedAt)}</time>
                  {m.content}
                </div>
              ))
          )}
        </div>
      )}
      <div className="cr-winner-actions">
        <Tooltip title={t('table.copyNickname')}>
          <IconButton
            aria-label={t('table.copyNickname')}
            onClick={() => props.onCopy(win.displayName)}
          >
            <ContentCopyRounded fontSize="small" />
          </IconButton>
        </Tooltip>
        {sender && (
          <Tooltip title={t('chatRoll.showMessages')}>
            <IconButton
              aria-label={t('chatRoll.showMessages')}
              aria-expanded={show}
              color={show ? 'primary' : 'default'}
              onClick={() => setShow(!show)}
            >
              <ChatBubbleOutlineRounded fontSize="small" />
            </IconButton>
          </Tooltip>
        )}
        <Button
          variant="contained"
          disabled={!props.canRoll}
          startIcon={props.busy ? <CircularProgress size={17} /> : <ShuffleRounded />}
          onClick={props.onReroll}
        >
          {props.batch.length > 1
            ? t('chatRoll.againCount', { count: props.batch.length })
            : t('chatRoll.another')}
        </Button>
      </div>
      {!props.canRoll && !props.busy && (
        <small>{t(props.batch.length > 1 ? 'chatRoll.drawLimit' : 'chatRoll.needTwo')}</small>
      )}
    </>
  )
}

export function ChatRollRollRevealOverlay(props: Props) {
  const { batch, entries } = props
  const [selected, setSelected] = useState(0)
  const win = batch[selected]
  const group = batch.length > 1
  const heading = group ? 'chatRoll.winnersTitle' : 'chatRoll.rollRevealWinnerLabel'
  const { t } = useTranslation()
  const reduced = useReducedMotion()
  const instant = reduced || !props.animateReveal
  const [finished, setFinished] = useState(!!instant)
  const [skipped, setSkipped] = useState(false)
  const position = useMotionValue(0)
  const y = useTransform(position, (x) => -x * 76)
  const played = useRef(false)
  const winner = useMemo(
    () => entries.find((p) => p.id === win.participantId),
    [entries, win.participantId],
  )
  // Only the server determines the result. The strip is a bounded visual sample.
  const ribbon = useMemo(
    () =>
      group
        ? []
        : Array.from({ length: stop + 7 }, (_, i) => {
            const index = i - 3
            const person = entries[(i + win.id) % entries.length]
            return index === stop || !person
              ? { displayName: win.displayName, roleIds: winner?.roleIds ?? [] }
              : person
          }),
    [group, entries, win.id, win.displayName, winner],
  )
  useEffect(() => {
    if (group || finished || instant) return
    const timeline = animate(position, [0, 17, stop + 0.055, stop], {
      duration: 3.72,
      delay: 0.3,
      times: [0, 0.64, 0.953, 1],
      ease: [[0.43, 0, 0.7, 0.56], [0.29, 0.53, 0.53, 1], ease],
      onComplete: () => setFinished(true),
    })
    return () => timeline.stop()
  }, [group, position, finished, instant])
  const done = finished || instant
  const quick = instant || skipped
  useEffect(() => {
    if (done && props.sound && !played.current) {
      played.current = true
      chatRollAudio.playRollWin()
    }
  }, [done, props.sound])
  function skip() {
    setSkipped(true)
    setFinished(true)
  }
  return (
    <Dialog
      open
      className="cr-reveal"
      aria-label={t(done ? heading : group ? 'chatRoll.rollingGroup' : 'chatRoll.rollingNow')}
      transitionDuration={instant ? 0 : 280}
      onClose={(_, reason) => {
        if (reason !== 'escapeKeyDown') return
        if (done) props.onClose()
        else skip()
      }}
    >
      <LayoutGroup id={'win' + batch[0].id}>
        <motion.div
          className="cr-stage"
          initial={instant ? false : { scale: 0.88, y: 16, opacity: 0 }}
          animate={{ scale: 1, y: 0, opacity: 1 }}
          transition={spring}
        >
          {!done ? (
            <>
              {group ? (
                <GroupRollReveal batch={batch} entries={entries} onFinish={setFinished} />
              ) : (
                <div className="cr-reel" aria-hidden>
                  <motion.div layoutId="glass" className="cr-lens" transition={spring} />
                  <motion.div className="cr-strip" style={{ y }}>
                    {ribbon.map((p, i) => (
                      <RibbonRow key={i} position={position} index={i - 3} person={p} />
                    ))}
                  </motion.div>
                </div>
              )}
              <Button className="cr-skip" color="inherit" onClick={skip}>
                {t('chatRoll.skipReveal')}
              </Button>
            </>
          ) : (
            <motion.div
              layoutId={quick ? undefined : 'glass'}
              transition={spring}
              className="cr-winner"
              data-group={group}
              data-quick={!!quick}
            >
              <IconButton
                className="cr-exit"
                disabled={props.busy}
                aria-label={t('common.close')}
                onClick={props.onClose}
              >
                <CloseRounded />
              </IconButton>
              {!quick &&
                Array.from({ length: 16 }, (_, i) => (
                  <motion.i
                    aria-hidden
                    key={i}
                    initial={{ opacity: 0 }}
                    animate={{
                      x: Math.cos((i * Math.PI) / 8) * (100 + (i % 4) * 22),
                      y: Math.sin((i * Math.PI) / 8) * 93,
                      opacity: [0, 0.95, 0],
                      scale: [0.5, 1, 0.4],
                    }}
                    transition={{ duration: 0.95, ease, delay: 0.08 + (i % 3) * 0.045 }}
                  />
                ))}
              <motion.div layoutId={quick ? undefined : 'avatar'} transition={spring}>
                <RollAvatar name={win.displayName} />
              </motion.div>
              <motion.span
                className="cr-eyebrow"
                initial={quick ? false : { opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.17, duration: 0.3, ease }}
              >
                {t(heading)}
                {group ? ' · ' + batch.length : ''}
              </motion.span>
              <motion.h2 layoutId={quick ? undefined : 'name'} transition={spring}>
<Nickname name={win.displayName} />
              </motion.h2>
              <motion.div
                className="cr-tools"
                initial={quick ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.24, duration: 0.32, ease }}
              >
                {group && (
                  <div className="cr-group" aria-label={t('chatRoll.winnersTitle')}>
                    {batch.map((item, index) => (
                      <button
                        type="button"
                        key={item.id}
                        aria-pressed={selected === index}
                        title={item.displayName}
                        data-status={item.responseStatus}
                        onClick={() => setSelected(index)}
                      >
                        <span>{index + 1}</span>
                        <Nickname name={item.displayName} />
                        <span
                          aria-label={t(
                            item.responseStatus === 'confirmed'
                              ? 'chatRoll.winnerConfirmed'
                              : item.responseStatus === 'pending'
                                ? 'chatRoll.winnersSectionAwaiting'
                                : item.responseStatus === 'no_response'
                                  ? 'chatRoll.winnerNoResponse'
                                  : 'chatRoll.winnerResponseNotRequired',
                          )}
                        >
                          {item.responseStatus === 'confirmed'
                            ? <ConfirmGlyph size={16}/>
                            : item.responseStatus === 'pending'
                              ? <TimerGlyph size={16}/>
                              : item.responseStatus === 'no_response'
                                ? <CloseGlyph size={16}/>
                                : ''}
                        </span>
                      </button>
                    ))}
                  </div>
                )}
                <WinnerTools
                  key={win.id}
                  win={win}
                  props={props}
                  sender={winner?.providerUserId}
                />
              </motion.div>
            </motion.div>
          )}
        </motion.div>
      </LayoutGroup>
    </Dialog>
  )
}
