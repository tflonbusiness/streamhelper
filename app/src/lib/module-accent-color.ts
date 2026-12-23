import { type Theme } from '@mui/material/styles'
import type { ModuleIconVariant } from '@/lib/modules'
import { getModuleDefinition } from '@/lib/modules'
import { colors } from '@/theme/colors'

export function moduleAccentColor(
  variant: ModuleIconVariant,
  theme: Theme,
): string {
  switch (variant) {
    case 'primary':
      return theme.palette.primary.main
    case 'success':
      return theme.palette.success.main
    case 'warning':
      return theme.palette.warning.main
    case 'danger':
      return theme.palette.error.main
    case 'info':
      return theme.palette.info.main
    case 'purple':
      return colors.purple[500]
    case 'muted':
      return theme.palette.text.secondary
    default:
      return colors.widget[variant]
  }
}

export function moduleAccentForModuleId(moduleId: string, theme: Theme): string {
  const variant =
    getModuleDefinition(moduleId)?.iconVariant ??
    'primary'
  return moduleAccentColor(variant, theme)
}
