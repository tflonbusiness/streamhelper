import { UserGlyph as PersonIcon } from '@/components/Icons'
import { Box, Button, Stack, TextField, Typography } from '@mui/material'
import { styled } from '@mui/material/styles'
import { SectionHeader } from '@/components/SectionHeader'
import { useEffect, useMemo, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import type { PrizeSpinSector } from '@/api/prize-spin'
import {
  isCompleteWinPercentTotal,
  sumWinPercent,
} from '@/components/prize-spin/session/prize-spin-session-utils'
import {
  StyledSessionCardContent,
  StyledSessionIntrinsicHeightCard,
} from '@/components/prize-spin/session/prizeSpinSessionStyles'
import { StatusAlert, type StatusAlertTone } from '@/components/StatusAlert'
import { useNotification } from '@/context/NotificationContext'
import { WHEEL_SPIN_COOLDOWN_MS } from '@/lib/prize-spin-wheel-overlay-timing'
import { validateParticipantNick } from '@/lib/prize-spin-validation'
import { useSpinPrizeSpin } from '@/queries/use-prize-spin-session'

type PrizeSpinSessionSpinSectionProps = {
  accountId: number
  prizeSpinId: number
  sectors: PrizeSpinSector[]
  readOnly: boolean
}

const SpinControls = styled(Stack)(({ theme }) => ({
  alignItems: 'flex-start',
  flexDirection: 'column',
  gap: theme.spacing(2),
  [theme.breakpoints.up('sm')]: {
    flexDirection: 'row',
  },
}))

const ParticipantField = styled(TextField)(({ theme }) => ({
  '& .MuiOutlinedInput-root': {
    backgroundColor: theme.palette.background.default,
  },
}))

const SpinButton = styled(Button)(({ theme }) => ({
  flexShrink: 0,
  minWidth: 120,
  [theme.breakpoints.up('sm')]: {
    minWidth: 120,
  },
}))

const SpinFormStack = styled(Stack)(({ theme }) => ({
  gap: theme.spacing(3),
}))

export const PrizeSpinSessionSpinSection = (
  props: PrizeSpinSessionSpinSectionProps,
) => {
  const { t } = useTranslation()
  const { showSuccess, showError } = useNotification()
  const [participantNick, setParticipantNick] = useState('')
  const [spinError, setSpinError] = useState<string | null>(null)
  const [wheelCooldown, setWheelCooldown] = useState(false)
  const wheelCooldownTimerRef = useRef<ReturnType<typeof setTimeout> | null>(
    null,
  )

  const spinMutation = useSpinPrizeSpin(props.accountId, props.prizeSpinId)
  const isSpinning = spinMutation.isPending || wheelCooldown

  useEffect(() => {
    return () => {
      if (wheelCooldownTimerRef.current !== null) {
        window.clearTimeout(wheelCooldownTimerRef.current)
      }
    }
  }, [])

  const startWheelCooldown = () => {
    if (wheelCooldownTimerRef.current !== null) {
      window.clearTimeout(wheelCooldownTimerRef.current)
    }
    setWheelCooldown(true)
    wheelCooldownTimerRef.current = window.setTimeout(() => {
      setWheelCooldown(false)
      wheelCooldownTimerRef.current = null
    }, WHEEL_SPIN_COOLDOWN_MS)
  }

  const totalWinPercent = useMemo(
    () => sumWinPercent(props.sectors),
    [props.sectors],
  )
  const isWinPercentComplete = isCompleteWinPercentTotal(totalWinPercent)

  const canSpin =
    !props.readOnly &&
    participantNick.trim().length > 0 &&
    props.sectors.length >= 2 &&
    isWinPercentComplete &&
    !isSpinning

  const spinReadiness = useMemo(() => {
    const messages: string[] = []

    if (isSpinning) {
      messages.push(t('prizeSpin.spinInProgress'))
    }
    if (participantNick.trim().length === 0) {
      messages.push(t('prizeSpin.enterNickToSpin'))
    }
    if (props.sectors.length < 2) {
      messages.push(t('prizeSpin.needTwoSectors'))
    }
    if (!isCompleteWinPercentTotal(totalWinPercent)) {
      messages.push(t('prizeSpin.percentMustTotal100'))
    }

    if (messages.length === 0) {
      return {
        tone: 'success' as const,
        messages: [t('prizeSpin.readyToSpin')],
      }
    }

    const hasValidationIssue =
      participantNick.trim().length === 0 ||
      props.sectors.length < 2 ||
      !isCompleteWinPercentTotal(totalWinPercent)
    const tone: StatusAlertTone = hasValidationIssue ? 'warning' : 'info'

    return { tone, messages }
  }, [isSpinning, participantNick, props.sectors.length, totalWinPercent, t])

  const handleSpin = async () => {
    if (isSpinning) {
      return
    }

    const nickError = validateParticipantNick(participantNick)
    if (nickError) {
      setSpinError(nickError)
      return
    }
    if (!canSpin) {
      return
    }

    setSpinError(null)

    try {
      const win = await spinMutation.mutateAsync(participantNick.trim())
      startWheelCooldown()
      setParticipantNick('')
      showSuccess(
        t('prizeSpin.spinResult', {
          nick: win.participantNick,
          label: win.sectorLabel,
        }),
      )
    } catch (spinFailure) {
      const message =
        spinFailure instanceof Error
          ? spinFailure.message
          : t('prizeSpin.couldNotSpin')
      setSpinError(message)
      showError(message)
    }
  }

  return (
    <StyledSessionIntrinsicHeightCard elevation={0}>
      <StyledSessionCardContent>
        <SectionHeader
          title={t('prizeSpin.spinForViewer')}
          description={t('prizeSpin.spinForViewerDescription')}
          icon={PersonIcon}
          iconVariant="purple"
          showDivider
        />
        <SpinFormStack>
          <SpinControls direction={{ xs: 'column', sm: 'row' }} spacing={2}>
            <ParticipantField
              label={t('common.participantNick')}
              placeholder={t('prizeSpin.viewerNickPlaceholder')}
              value={participantNick}
              onChange={(event) => setParticipantNick(event.target.value)}
              disabled={props.readOnly}
              fullWidth
              size="small"
            />
            <SpinButton
              type="button"
              variant="contained"
              disabled={!canSpin}
              onClick={() => void handleSpin()}
            >
              {isSpinning ? t('common.spinning') : t('common.spin')}
            </SpinButton>
          </SpinControls>
          <StatusAlert tone={spinReadiness.tone}>
            {spinReadiness.messages.length === 1 ? (
              spinReadiness.messages[0]
            ) : (
              <Box component="ul" sx={{ m: 0, pl: 2.5 }}>
                {spinReadiness.messages.map((message) => (
                  <Typography component="li" variant="body2" key={message}>
                    {message}
                  </Typography>
                ))}
              </Box>
            )}
          </StatusAlert>
          {spinError ? (
            <StatusAlert tone="error">{spinError}</StatusAlert>
          ) : null}
        </SpinFormStack>
      </StyledSessionCardContent>
    </StyledSessionIntrinsicHeightCard>
  )
}
