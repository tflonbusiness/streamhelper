import { Box, Stack, Typography } from '@mui/material'
import { styled } from '@mui/material/styles'
import { Link } from 'react-router-dom'
import { colors } from '@/theme/colors'
import { moduleLiveHeroCardSx } from '@/lib/module-page-chrome'

export const SessionMeta = styled(Typography)({
  color: colors.neutral[400],
  fontSize: '0.8125rem',
  fontVariantNumeric: 'tabular-nums',
  lineHeight: 1.5,
  overflowWrap: 'anywhere',
})

export const SessionIndex = styled('span')({
  color: colors.neutral[400],
  fontSize: '0.8125rem',
  fontWeight: 500,
  fontVariantNumeric: 'tabular-nums',
  flexShrink: 0,
})

export const StyledHeroSection = styled(Stack)(({ theme }) => ({
  gap: theme.spacing(1.5),
}))

export const StyledSectionLabel = styled(Typography)(({ theme }) => ({
  fontSize: '0.875rem',
  fontWeight: 500,
  color: theme.palette.text.secondary,
}))

export const StyledHeroCard = styled(Stack, {
  shouldForwardProp: (prop) => prop !== 'empty',
})<{ empty?: boolean }>(({ theme, empty }) => ({
  padding: theme.spacing(2),
  gap: theme.spacing(1),
  ...(moduleLiveHeroCardSx(theme, empty) as object),
  '& > *': {
    position: 'relative',
    zIndex: 1,
  },
}))

export const StyledTitleRow = styled(Stack)(({ theme }) => ({
  flexDirection: 'row',
  flexWrap: 'wrap',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: theme.spacing(1.5),
}))

export const StyledTitleMain = styled(Box)({
  flex: '1 1 164px',
  minWidth: 0,
  display: 'flex',
  alignItems: 'center',
  gap: 8,
})

export const StyledTitleLink = styled(Link)(({ theme }) => ({
  flex: 1,
  minWidth: 0,
  textDecoration: 'none',
  color: 'inherit',
  borderRadius: theme.shape.borderRadius,
  '&:focus-visible': {
    outline: `2px solid ${theme.palette.primary.main}`,
    outlineOffset: 2,
  },
}))

export const StyledHeroTitle = styled(Typography)({
  fontWeight: 600,
  fontSize: '1.125rem',
  lineHeight: 1.35,
  overflowWrap: 'anywhere',
})
