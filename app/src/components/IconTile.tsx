import type { SvgIconComponent } from '@mui/icons-material'
import Box from '@mui/material/Box'
import { alpha, useTheme, type Theme } from '@mui/material/styles'
import type { ModuleIconVariant } from '@/lib/modules'
import { moduleAccentColor } from '@/lib/module-accent-color'

export type TileIcon = SvgIconComponent

export type IconTileVariant = ModuleIconVariant | 'secondary'

type IconTileProps = {
  icon: TileIcon
  variant?: IconTileVariant
  size?: 'sm' | 'md' | 'lg'
  className?: string
}

const sizeMap = {
  sm: { box: 28, icon: 18 },
  md: { box: 40, icon: 22 },
  lg: { box: 48, icon: 26 },
} as const

function getVariantColors(variant: IconTileVariant, theme: Theme) {
  const color = variant === 'secondary' ? theme.palette.text.secondary : moduleAccentColor(variant, theme)
  const muted = variant === 'muted' || variant === 'secondary'
  return { bg: alpha(color, muted ? 0.09 : 0.18), color }
}

export function IconTile({
  icon: Icon,
  variant = 'primary',
  size = 'md',
  className,
}: IconTileProps) {
  const theme = useTheme()
  const sizes = sizeMap[size]
  const variantColors = getVariantColors(variant, theme)

  return (
    <Box
      className={className}
      sx={{
        display: 'flex',
        flexShrink: 0,
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: '30%',
        width: sizes.box,
        height: sizes.box,
        bgcolor: variantColors.bg,
        color: variantColors.color,
      }}
    >
      <Icon sx={{ fontSize: sizes.icon }} aria-hidden />
    </Box>
  )
}
