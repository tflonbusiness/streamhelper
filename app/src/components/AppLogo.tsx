import Box from '@mui/material/Box'
import type { SxProps, Theme } from '@mui/material/styles'

const sizeMap = {
  sidebarCompact: 28,
  sidebar: 32,
  md: 48,
  lg: 64,
} as const

export type AppLogoSize = keyof typeof sizeMap

export function appLogoSx(sizePx: number): SxProps<Theme> {
  return {
    width: sizePx,
    height: sizePx,
    flexShrink: 0,
    display: 'block',
  }
}

type AppLogoProps = {
  alt: string
  size?: AppLogoSize | number
  className?: string
}

export function AppLogo({ alt, size = 'md', className }: AppLogoProps) {
  const sizePx = typeof size === 'number' ? size : sizeMap[size]

  return (
    <Box
      component="img"
      src="/logo.svg"
      alt={alt}
      className={className}
      sx={appLogoSx(sizePx)}
    />
  )
}
