import { alpha, type SxProps, type Theme } from '@mui/material/styles'

export function moduleLiveHeroCardSx(
  theme: Theme,
  empty?: boolean,
): SxProps<Theme> {
  return {
    position: 'relative',
    overflow: 'hidden',
    border: `1px solid ${empty ? theme.palette.divider : alpha(theme.palette.primary.main, 0.2)}`,
    borderRadius: 16,
    backgroundColor: empty
      ? alpha(theme.palette.text.primary, 0.035)
      : alpha(theme.palette.primary.main, 0.055),
  }
}
