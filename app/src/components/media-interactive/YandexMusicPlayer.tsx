import { useEffect, useRef, useState } from 'react'
import { Box, Button, Stack, Typography } from '@mui/material'
import type { MediaInteractiveItem } from '@/api/media-interactive'
import { MediaInteractivePlayerCard } from './MediaInteractivePlayerCard'

const origin = 'https://music.yandex.ru'

type Props = {
  track: MediaInteractiveItem
  paused: boolean
  width: number
  height: number
  showVideo: boolean
  onUnavailable: (itemId: number) => Promise<void>
  onFinish: (itemId: number, failed: boolean) => void
}

function playerUrl(track: MediaInteractiveItem) {
  const url = new URL('/iframe/', origin)
  url.searchParams.set('parentOrigin', window.location.origin)
  // The compact external-player layout enables the iframe's message interface.
  url.searchParams.set('display', 'bandlink-wiki')
  url.searchParams.set('theme', 'dark')
  const album = track.trackUrl.match(/\/album\/(\d+)\/track\//)?.[1]
  url.hash = 'track/' + track.trackId + (album ? '/' + album : '')
  return url.href
}

export function YandexMusicPlayer({ track, paused, width, height, showVideo, onFinish, onUnavailable }: Props) {
  const frame = useRef<HTMLIFrameElement>(null)
  const [ready, setReady] = useState(false)
  const [attempt, setAttempt] = useState(0)
  const [unavailable, setUnavailable] = useState(false)
  const [playing, setPlaying] = useState(false)
  const started = useRef(false)
  const finished = useRef(false)

  useEffect(() => {
    if (paused || playing || unavailable) return
    const timer = window.setTimeout(() => {
      if (!finished.current) setUnavailable(true)
    }, ready ? 12000 : 15000)
    return () => window.clearTimeout(timer)
  }, [ready, attempt, paused, playing, unavailable])

  useEffect(() => {
    if (!unavailable || paused || finished.current) return
    finished.current = true
    void onUnavailable(track.id).catch(() => {
      finished.current = false
    })
  }, [unavailable, paused, onUnavailable, track.id])

  useEffect(() => {
    const receive = (event: MessageEvent) => {
      if (event.origin !== origin || event.source !== frame.current?.contentWindow ||
          event.data?.source !== 'YANDEX_MUSIC' || finished.current) return

      const { type, payload } = event.data
      if (type === 'READY') {
        setUnavailable(false)
        setReady(true)
        return
      }
      const state = type === 'STATE' ? payload?.status : null
      if (state === 'PLAYING') {
        started.current = true
        setPlaying(true)
        setUnavailable(false)
      }
      if (state === 'PAUSED' || state === 'LOADING') setPlaying(false)
      if (state === 'ERROR' || type === 'ERROR') {
        setUnavailable(true)
        return
      }
      const ended = state === 'ENDED' || (state === 'STOPPED' && started.current)
      if (ended && started.current) {
        finished.current = true
        onFinish(track.id, false)
      }
    }
    window.addEventListener('message', receive)
    return () => window.removeEventListener('message', receive)
  }, [track.id, onFinish])

  useEffect(() => {
    if (!ready || finished.current) return
    const type = paused ? 'PAUSE' : started.current ? 'RESUME' : 'PLAY_SOURCE'
    frame.current?.contentWindow?.postMessage({ source: 'EXTERNAL_PLAYER', type }, origin)
  }, [paused, ready])

  return (
    <Box sx={{ width, maxWidth: '100%', overflow: 'hidden', borderRadius: 2 }}>
      {showVideo && (
        <MediaInteractivePlayerCard variant="overlay" track={track} paused={paused}
          overlayBarWidth={width} overlayVideoChrome />
      )}
      {unavailable ? (
        <Stack direction="row" sx={{ height, alignItems: 'center', bgcolor: 'background.paper', px: 1, gap: 1 }}>
          <Typography variant="caption" sx={{ flex: 1 }}>Yandex Music unavailable</Typography>
          <Button size="small" onClick={() => {
            started.current = false
            finished.current = false
            setPlaying(false)
            setReady(false)
            setUnavailable(false)
            setAttempt(value => value + 1)
          }}>Retry</Button>
          <Button size="small" onClick={() => onFinish(track.id, true)}>Skip</Button>
        </Stack>
      ) : (
        <iframe ref={frame} src={playerUrl(track)} title={track.title} width="100%" height={height}
          allow="autoplay; encrypted-media" referrerPolicy="origin" style={{ display: 'block', border: 0 }} />
      )}
    </Box>
  )
}
