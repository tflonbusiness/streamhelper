import type { SxProps, Theme } from '@mui/material/styles'
import { cardSx } from '@/theme/colors'

export const loginCardSx: SxProps<Theme> = {
  ...cardSx,
  p: { xs: 2.5, sm: 4 },
  borderRadius: 2,
}

export const loginFeatureListSx: SxProps<Theme> = {
  pt: 3,
  borderTop: 1,
  borderColor: 'divider',
}
