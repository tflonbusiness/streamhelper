import { Box, Skeleton, Typography } from '@mui/material'
import { alpha, styled } from '@mui/material/styles'
import { useTranslation } from 'react-i18next'
import type { BonusBuyRecord } from '@/api/bonus-buy'
import {
  formatBonusBuyDateTime,
  formatBonusBuyUsd,
} from '@/components/bonus-buy/bonus-buy-page/bonus-buy-page-utils'
import { bonusBuyHistoryStatusChip } from '@/components/bonus-buy/bonus-buy-page/bonusBuyHistoryStatusChip'
import { ChatRollSessionIdBadge } from '@/components/chat-roll/session/ChatRollSessionIdBadge'
import { OpenSessionButton } from '@/components/OpenSessionButton'
import { bonusBuySessionRoute } from '@/lib/routes'
import {
  SessionMeta,
  StyledHeroCard,
  StyledHeroSection,
  StyledHeroTitle,
  StyledSectionLabel,
  StyledTitleLink,
  StyledTitleMain,
  StyledTitleRow,
} from '@/components/session/liveSessionStyles'
import { colors } from '@/theme/colors'

type BonusBuyHistoryLiveHeroProps = {
  record: BonusBuyRecord | null
  loading?: boolean
}

const StyledBalanceRow = styled(Box)(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  flexWrap: 'wrap',
  gap: theme.spacing(1),
}))

const StyledBalanceLabel = styled(Typography)(({ theme }) => ({
  fontSize: '0.8125rem',
  fontWeight: 500,
  color: theme.palette.text.secondary,
}))

const StyledBalanceValue = styled('span')(({ theme }) => ({
  display: 'inline-block',
  maxWidth: '100%',
  overflow: 'hidden',
  textOverflow: 'ellipsis',
  whiteSpace: 'nowrap',
  fontSize: '1.125rem',
  fontWeight: 600,
  lineHeight: 1.35,
  color: theme.palette.primary.light,
  fontVariantNumeric: 'tabular-nums',
}))

const StyledHint = styled(Typography)(({ theme }) => ({
  fontSize: '0.8125rem',
  color: theme.palette.text.secondary,
  lineHeight: 1.5,
}))

const StyledCardActions = styled(Box)(({ theme }) => ({
  display: 'flex',
  justifyContent: 'flex-end',
  marginTop: theme.spacing(0.5),
  paddingTop: theme.spacing(1.5),
  borderTop: '1px solid',
  borderColor: alpha(colors.neutral[100], 0.08),
  '& .MuiButton-root': {
    width: 'auto',
    flex: 'none',
  },
}))

export function BonusBuyHistoryLiveHero({
  record,
  loading = false,
}: BonusBuyHistoryLiveHeroProps) {
  const { t } = useTranslation()

  return (
    <StyledHeroSection>
      <Box component="h3" sx={{ margin: 0 }}>
        <StyledSectionLabel>{t('bonusBuy.historyLiveNowTitle')}</StyledSectionLabel>
      </Box>
      {loading ? (
        <Skeleton variant="rounded" height={160} />
      ) : record ? (
        <StyledHeroCard>
          <StyledTitleRow>
            <StyledTitleMain>
              <ChatRollSessionIdBadge sessionId={record.id} aria-hidden />
              <StyledTitleLink
                to={bonusBuySessionRoute(record.id)}
                aria-label={t('table.openAria', { title: record.name })}
              >
                <StyledHeroTitle>{record.name}</StyledHeroTitle>
              </StyledTitleLink>
            </StyledTitleMain>
            {bonusBuyHistoryStatusChip(record, t)}
          </StyledTitleRow>
          <StyledBalanceRow>
            <StyledBalanceLabel>
              {t('bonusBuy.historyStartBalanceLabel')}
            </StyledBalanceLabel>
            <StyledBalanceValue title={record.startBalance}>
              {formatBonusBuyUsd(record.startBalance, record.currencyCode)}
            </StyledBalanceValue>
          </StyledBalanceRow>
          <SessionMeta>
            {t('bonusBuy.historyCardMeta', {
              author: record.createdByName,
              created: formatBonusBuyDateTime(record.createdAt),
            })}
          </SessionMeta>
          <StyledHint>{t('bonusBuy.historyLiveHint')}</StyledHint>
          <StyledCardActions>
            <OpenSessionButton
              to={bonusBuySessionRoute(record.id)}
              variant="contained"
              size="medium"
              fullWidth={false}
              aria-label={t('table.openAria', { title: record.name })}
            />
          </StyledCardActions>
        </StyledHeroCard>
      ) : (
        <StyledHeroCard empty>
          <StyledHeroTitle>{t('bonusBuy.historyNoLiveSession')}</StyledHeroTitle>
          <StyledHint>{t('bonusBuy.historyNoLiveHint')}</StyledHint>
        </StyledHeroCard>
      )}
    </StyledHeroSection>
  )
}
