import type { RollPresentation } from '@/api/chat-roll'
import { Box, useMediaQuery, useTheme } from '@mui/material'
import { Fragment, useRef, useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { WorkspaceTabs } from '@/components/WorkspaceTabs'
import { chatRollSessionWorkspaceGridSx } from './chat-roll-session-workspace-layout'

type PanelsProps = {
  chat: ReactNode
  participants: ReactNode
  winners: ReactNode
  chatVisible: boolean
  presentation: RollPresentation
  onChange: (update: RollPresentation) => void
}

export function ChatRollPanels({
  chat,
  participants,
  winners,
  chatVisible,
  presentation,
  onChange,
}: PanelsProps) {
  const { t } = useTranslation()
  const theme = useTheme()
  const wide = useMediaQuery(theme.breakpoints.up('lg'))
  const [tab, setTab] = useState(0)
  const panels = [chat, participants, winners]
  const labels = [
    t('chatRoll.chatShort'),
    t('chatRoll.participantsTitle'),
    t('chatRoll.winnersTitle'),
  ]
  const grid = useRef<HTMLDivElement>(null)
  const widths = presentation.columns ?? [34, 33]
  const split = presentation.split ?? 50
  const setWidths = (columns: number[]) => onChange({ columns })
  const setSplit = (split: number) => onChange({ split })
  const first = chatVisible ? 0 : 1
  const tracks = chatVisible
    ? [widths[0], 100 - widths[0] - widths[1], widths[1]]
    : [100 - split, split]

  if (!wide) {
    return (
      <>
        <WorkspaceTabs
          label={t('chatRoll.workspace')}
          labels={labels}
          value={tab}
          onChange={setTab}
        />
        {panels.map((panel, i) => (
          <Box
            key={i}
            sx={{
              display: tab === i ? 'flex' : 'none',
              minHeight: 0,
              height: {
                xs: 'clamp(288px, calc(100dvh - 468px), 780px)',
                sm: 'clamp(300px, calc(100dvh - 435px), 860px)',
                md: 'clamp(300px, calc(100dvh - 368px), 860px)',
              },
            }}
          >
            {panel}
          </Box>
        ))}
      </>
    )
  }

  return (
    <Box
      ref={grid}
      sx={[
        chatRollSessionWorkspaceGridSx(theme),
        {
          display: 'grid',
          gridTemplateColumns: tracks.map((n) => `minmax(0,${n}fr)`).join(' 16px '),
        },
      ]}
    >
      {panels.map((panel, i) => {
        if (i < first) return null
        const max = i < 2 && chatVisible ? 74 - widths[1 - i] : 74
        const current = chatVisible ? widths[i] : split
        const adjust = (value: number) => {
          const bounded = Math.round(Math.max(26, Math.min(max, value)))
          if (!chatVisible) return setSplit(bounded)
          const next = [...widths]
          next[i] = bounded
          setWidths(next)
        }
        return (
          <Fragment key={i}>
            {panel}
            {i < 2 && (
              <Box
                role="separator"
                aria-orientation="vertical"
                aria-label={labels[i === 0 ? 0 : 2]}
                title={labels[i === 0 ? 0 : 2]}
                tabIndex={0}
                aria-valuemin={26}
                aria-valuemax={max}
                aria-valuenow={current}
                onPointerDown={(e) => {
                  if (e.isPrimary && e.button === 0)
                    e.currentTarget.setPointerCapture(e.pointerId)
                }}
                onPointerMove={(e) => {
                  if (!grid.current || !e.currentTarget.hasPointerCapture(e.pointerId)) return
                  const rect = grid.current.getBoundingClientRect()
                  const available = rect.width - (tracks.length - 1) * 16
                  const distance = i === 0 ? e.clientX - rect.left : rect.right - e.clientX
                  adjust(((distance - 8) * 100) / available)
                }}
                onDoubleClick={() => (chatVisible ? setWidths([34, 33]) : setSplit(50))}
                onKeyDown={(e) => {
                  if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return
                  e.preventDefault()
                  adjust(current + (e.key === 'ArrowRight' ? 1 : -1) * (i === 0 ? 1 : -1))
                }}
                sx={{
                  cursor: 'col-resize',
                  touchAction: 'none',
                  display: 'grid',
                  placeItems: 'center',
                  '&::after': {
                    content: '""',
                    width: 3,
                    height: 36,
                    bgcolor: 'divider',
                    borderRadius: 2,
                  },
                  '&:hover::after, &:focus-visible::after, &:active::after': {
                    bgcolor: 'primary.main',
                  },
                }}
              />
            )}
          </Fragment>
        )
      })}
    </Box>
  )
}
