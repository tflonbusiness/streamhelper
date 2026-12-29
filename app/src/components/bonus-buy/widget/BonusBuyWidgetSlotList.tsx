import useMediaQuery from '@mui/material/useMediaQuery'
import { useLayoutEffect, useRef, useState } from 'react'
import type { BonusBuySlot } from '@/api/bonus-buy'
import type { BonusBuyWidgetTheme } from '@/lib/bonus-buy-widget-presentation'
import {
  StyledSlotListContainer,
  StyledSlotScrollTrack,
} from '@/components/bonus-buy/widget/bonus-buy-widget-styles'
import { BonusBuyWidgetSlotRow } from '@/components/bonus-buy/widget/BonusBuyWidgetSlotRow'

const AUTO_SCROLL_SECONDS_PER_ITEM = 3.5

type BonusBuyWidgetSlotListProps = {
  listSlots: BonusBuySlot[]
  theme: BonusBuyWidgetTheme
  currencyCode: string
}

export function BonusBuyWidgetSlotList({
  listSlots,
  theme,
  currencyCode,
}: BonusBuyWidgetSlotListProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const trackRef = useRef<HTMLDivElement>(null)
  const reduced = useMediaQuery('(prefers-reduced-motion: reduce)')
  const [loop, setLoop] = useState(false)
  const frame = useRef(0)
  const [manual, setManual] = useState(false)
  const count = listSlots.length
  const auto = loop && !manual && !reduced
  const slotsToRender = auto ? [...listSlots, ...listSlots] : listSlots

  useLayoutEffect(() => {
    const box = containerRef.current
    const track = trackRef.current
    if (!box || !track) return
    const measure = () => {
      const last = track.children[count - 1] as HTMLElement | undefined
      setLoop(
        !!last &&
          last.offsetTop + last.offsetHeight - (track.children[0] as HTMLElement).offsetTop >
            box.clientHeight - 8,
      )
    }
    const observer = new ResizeObserver(measure)
    observer.observe(box)
    observer.observe(track)
    measure()
    return () => observer.disconnect()
  }, [count])

  useLayoutEffect(() => {
    const box = containerRef.current
    const track = trackRef.current
    if (!box || !track || !auto || !count) return
    const first = track.children[0] as HTMLElement
    const next = track.children[count] as HTMLElement
    const distance = next.offsetTop - first.offsetTop
    if (distance <= 0) return
    const duration = Math.max(count * AUTO_SCROLL_SECONDS_PER_ITEM, 12) * 1000
    let pos = box.scrollTop
    let last = performance.now()
    function tick(now: number) {
      pos = (pos + (distance * Math.min(100, now - last)) / duration) % distance
      box!.scrollTop = pos
      last = now
      frame.current = requestAnimationFrame(tick)
    }
    frame.current = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame.current)
  }, [auto, count])

  useLayoutEffect(() => {
    const box = containerRef.current
    if (!box || reduced) return
    let resume: number | undefined
    const pause = () => {
      cancelAnimationFrame(frame.current)
      setManual(true)
      clearTimeout(resume)
      resume = window.setTimeout(() => setManual(false), 5000)
    }
    const wheel = (event: WheelEvent) => {
      if (event.ctrlKey || !event.deltaY || !loop) return
      event.preventDefault()
      pause()
      const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? box.clientHeight : 1
      box.scrollTop += event.deltaY * unit
    }
    box.addEventListener('wheel', wheel, { passive: false })
    const events = ['touchstart', 'touchmove', 'keydown']
    events.forEach((event) => box.addEventListener(event, pause, { passive: true }))
    return () => {
      box.removeEventListener('wheel', wheel)
      clearTimeout(resume)
      events.forEach((event) => box.removeEventListener(event, pause))
    }
  }, [reduced, loop])

  return (
    <StyledSlotListContainer
      tabIndex={loop ? 0 : undefined}
      ref={containerRef}
      widgetTheme={theme}
    >
      <StyledSlotScrollTrack ref={trackRef}>
        {slotsToRender.map((slot, index) => (
          <BonusBuyWidgetSlotRow
            key={`${auto ? Math.floor(index / listSlots.length) : 0}-${slot.id}`}
            slot={slot}
            theme={theme}
            currencyCode={currencyCode}
          />
        ))}
      </StyledSlotScrollTrack>
    </StyledSlotListContainer>
  )
}
