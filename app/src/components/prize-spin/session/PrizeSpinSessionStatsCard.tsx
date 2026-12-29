import { StatsGlyph as BarChartIcon } from '@/components/Icons'
import { Box, Chip, Stack, Typography } from '@mui/material'
import { alpha, styled, useTheme } from '@mui/material/styles'
import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import type { PrizeSpinSector, PrizeSpinWin } from '@/api/prize-spin'
import { SectionHeader } from '@/components/SectionHeader'
import { buildWinnerSectorStats } from '@/components/prize-spin/session/prize-spin-session-utils'
import { PrizeSpinSessionColorSwatch } from '@/components/prize-spin/session/PrizeSpinSessionColorSwatch'
import { PrizeSpinSessionTruncatedText } from '@/components/prize-spin/session/PrizeSpinSessionTruncatedText'
import {
  StyledSessionCardContent,
  StyledSessionIntrinsicHeightCard,
} from '@/components/prize-spin/session/prizeSpinSessionStyles'
import { StatusAlert } from '@/components/StatusAlert'
import { mutedChipSx } from '@/theme/colors'

type PrizeSpinSessionStatsCardProps = {
  wins: PrizeSpinWin[]
  sectors: PrizeSpinSector[]
}

const StatRows = styled(Stack)(({ theme }) => ({
  gap: theme.spacing(1.5),
}))

const StatRow = styled(Stack)({
  alignItems: 'flex-start',
  minWidth: 0,
})

const StatRowContent = styled(Box)({
  flex: 1,
  minWidth: 0,
})

const StatRowHeader = styled(Stack)({
  alignItems: 'baseline',
  justifyContent: 'space-between',
  minWidth: 0,
})

const StatLabel = styled(Box)({
  flex: 1,
  minWidth: 0,
  paddingRight: 8,
})

const StatValue = styled(Stack)({
  flexShrink: 0,
  alignItems: 'baseline',
})

const StatValueText = styled(Typography)({
  whiteSpace: 'nowrap',
})

const StatBarTrack = styled(Box)(({ theme }) => ({
  marginTop: theme.spacing(0.5),
  height: 3,
  borderRadius: theme.shape.borderRadius,
  backgroundColor: alpha(theme.palette.info.main, 0.15),
  overflow: 'hidden',
}))

const StatBarFill = styled(Box, {
  shouldForwardProp: (prop) => prop !== 'percent',
})<{ percent: number }>(({ theme, percent }) => ({
  height: '100%',
  width: `${percent}%`,
  borderRadius: theme.shape.borderRadius,
  backgroundColor: theme.palette.info.main,
  transition: 'width 0.2s ease',
}))

export const PrizeSpinSessionStatsCard = (
  props: PrizeSpinSessionStatsCardProps,
) => {
  const { t } = useTranslation()
  const theme = useTheme()
  const { total, rows } = useMemo(
    () => buildWinnerSectorStats(props.wins, props.sectors),
    [props.wins, props.sectors],
  )

  return (
    <StyledSessionIntrinsicHeightCard elevation={0}>
      <StyledSessionCardContent>
        <SectionHeader
          title={t('prizeSpin.statsTitle')}
          description={t('prizeSpin.statsDescription')}
          icon={BarChartIcon}
          iconVariant="info"
          showDivider
          action={
            <Chip
              label={t('prizeSpin.statsTotalRolls', { count: total })}
              size="small"
              sx={mutedChipSx(theme)}
            />
          }
        />
        {rows.length > 0 ? (
          <StatRows>
            {rows.map((row) => (
              <StatRow key={row.sectorId} direction="row" spacing={1}>
                <PrizeSpinSessionColorSwatch swatchColor={row.color} />
                <StatRowContent>
                  <StatRowHeader direction="row" spacing={1}>
                    <StatLabel>
                      <PrizeSpinSessionTruncatedText text={row.label} />
                    </StatLabel>
                    <StatValue direction="row" spacing={0.75}>
                      <StatValueText variant="body2" color="textSecondary">
                        {row.count}{' '}
                        <Typography
                          component="span"
                          variant="caption"
                          color="textSecondary"
                        >
                          ({row.actualPercent.toFixed(1)}%)
                        </Typography>
                      </StatValueText>
                    </StatValue>
                  </StatRowHeader>
                  <StatBarTrack>
                    <StatBarFill percent={row.actualPercent} />
                  </StatBarTrack>
                </StatRowContent>
              </StatRow>
            ))}
          </StatRows>
        ) : (
          <StatusAlert tone="info">
            {t('prizeSpin.statsEmpty')}
          </StatusAlert>
        )}
      </StyledSessionCardContent>
    </StyledSessionIntrinsicHeightCard>
  )
}
