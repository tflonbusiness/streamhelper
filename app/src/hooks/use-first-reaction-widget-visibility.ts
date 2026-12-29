import { useState } from 'react'

type VisibilityPhase = 'hidden' | 'entering' | 'visible' | 'exiting'

export function useFirstReactionWidgetVisibility(shouldShow: boolean) {
  const [phase, setPhase] = useState<VisibilityPhase>(
    shouldShow ? 'entering' : 'hidden',
  )
  // A reversal supersedes the outgoing animation, even on a rapid poll.
  if (shouldShow && (phase === 'hidden' || phase === 'exiting')) {
    setPhase('entering')
  } else if (!shouldShow && (phase === 'entering' || phase === 'visible')) {
    setPhase('exiting')
  }

  const handleAnimationEnd = () => {
    if (phase === 'entering') {
      setPhase('visible')
    } else if (phase === 'exiting') {
      setPhase('hidden')
    }
  }

  const isRendered = phase !== 'hidden'

  return { phase, isRendered, handleAnimationEnd }
}
