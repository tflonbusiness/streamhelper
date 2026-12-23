import { Stack } from '@mui/material'
import { styled } from '@mui/material/styles'
import { useTranslation } from 'react-i18next'
import type { MediaInteractiveItem } from '@/api/media-interactive'
import { MediaInteractivePlayerCard } from '@/components/media-interactive/MediaInteractivePlayerCard'
import { StyledSubsectionLabel } from './media-interactive-page-styles'

type MediaInteractiveNowPlayingHeroProps = {
  nowPlaying: MediaInteractiveItem | null | undefined
  paused: boolean
  loading?: boolean
  onTogglePause: () => void
  onSkip: () => void
}

const StyledHeroSection = styled(Stack)(({ theme }) => ({
  container: 'player / inline-size',
  gap: theme.spacing(1.5),
}))

export function MediaInteractiveNowPlayingHero({
  nowPlaying,
  paused,
  loading,
  onTogglePause,
  onSkip,
}: MediaInteractiveNowPlayingHeroProps) {
  const { t } = useTranslation()

  return (
    <StyledHeroSection>
      <StyledSubsectionLabel>
        {t('mediaInteractive.transport')}
      </StyledSubsectionLabel>
      <MediaInteractivePlayerCard
        variant="workspace"
        track={nowPlaying}
        paused={paused}
        loading={loading}
        onTogglePause={onTogglePause}
        onSkip={onSkip}
      />
    </StyledHeroSection>
  )
}
