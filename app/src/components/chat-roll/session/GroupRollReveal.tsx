import { ConfirmGlyph as CheckRounded } from '@/components/Icons'
import { memo, useCallback, useEffect, useRef, useState } from 'react'
import { motion } from 'motion/react'
import { useTranslation } from 'react-i18next'
import type { ChatRollParticipant, ChatRollWin } from '@/api/chat-roll'
import { Nickname, RollAvatar } from './RollAvatar'

type GroupProps = {
  entries: ChatRollParticipant[]
  batch: ChatRollWin[]
  onFinish: (done: boolean) => void
}

type LaneProps = {
  entries: ChatRollParticipant[]
  number: number
  total: number
  name: string
  seed: number
  onStop: () => void
}

// The reel runs once, even when the response status changes during the reveal.
const WinnerLane = memo(function WinnerLane({
  entries,
  number,
  total,
  name,
  seed,
  onStop,
}: LaneProps) {
  const [locked, setLocked] = useState(false)
  const fraction = (number - 1) / (total - 1)
  const stagger = Math.min(2.15, (total - 1) * 0.62)
  const duration = 3.65 - stagger * (1 - fraction)
  const steps = Math.round(duration * (total > 12 ? 3 : 6))
  const offset = (seed + number - 1) % Math.max(1, entries.length)
  const stop = -steps * 100
  return (
    <div className="cr-lane" data-locked={locked} data-winner={locked ? name : undefined}>
      <span className="cr-place">{number}</span>
      <div className="cr-slot">
        <motion.div
          className="cr-spool"
          initial={{ y: '0%' }}
          animate={{ y: ['0%', stop * 0.68 + '%', stop - 5 + '%', stop + '%'] }}
          transition={{
            delay: 0.3,
            duration,
            times: [0, 0.6, 0.95, 1],
            ease: [
              [0.43, 0, 0.7, 0.56],
              [0.29, 0.53, 0.53, 1],
              [0.23, 1, 0.32, 1],
            ],
          }}
          onAnimationComplete={() => {
            setLocked(true)
            onStop()
          }}
        >
          {Array.from({ length: steps + 1 }, (_, index) => {
            const person = entries.length
              ? entries[(offset + index) % entries.length]
              : undefined
            const nick = index === steps || !person ? name : person.displayName
            return (
              <div key={index} className="cr-slot-name">
                <RollAvatar name={nick} />
                <Nickname name={nick} />
              </div>
            )
          })}
        </motion.div>
      </div>
      <CheckRounded className="cr-locked-check" fontSize="small" />
    </div>
  )
})

export function GroupRollReveal({ batch, entries, onFinish }: GroupProps) {
  const { t } = useTranslation()
  const viewport = useRef<HTMLDivElement>(null)
  const [revealed, setRevealed] = useState(0)
  const total = batch.length
  const stopLane = useCallback(() => setRevealed((n) => n + 1), [])

  useEffect(() => {
    if (!revealed) return
    const list = viewport.current
    // Bring the next reel into view before it stops on short screens.
    const row = list?.children[Math.min(revealed, total - 1)] as HTMLElement | undefined
    if (list && row && row.offsetTop + row.offsetHeight > list.scrollTop + list.clientHeight) {
      list.scrollTop = row.offsetTop + row.offsetHeight - list.clientHeight
    }
    if (revealed === total) {
      const hold = window.setTimeout(() => onFinish(true), 650)
      return () => window.clearTimeout(hold)
    }
  }, [revealed, total, onFinish])

  return (
    <div className="cr-multi" data-dense={total > 5} data-count={total}>
      <div className="cr-multi-title" role="status">
        <span>
          {t(revealed === total ? 'chatRoll.winnersTitle' : 'chatRoll.rollingGroup')}
        </span>
        <strong>
          {revealed} / {total}
        </strong>
      </div>
      <div ref={viewport} className="cr-lanes" aria-hidden="true">
        {batch.map((win, i) => (
          <WinnerLane
            key={win.id}
            seed={batch[0].id}
            name={win.displayName}
            entries={entries}
            total={total}
            number={i + 1}
            onStop={stopLane}
          />
        ))}
      </div>
    </div>
  )
}
