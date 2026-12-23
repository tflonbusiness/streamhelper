import type { SvgIconComponent } from '@mui/icons-material'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import { useTranslation } from 'react-i18next'
import { moduleAccentForModuleId } from '@/lib/module-accent-color'
import { moduleDescriptionKey, moduleNameKey } from '@/lib/modules'

type ComingSoonGameCardProps = { moduleId: string; icon: SvgIconComponent }

export function ComingSoonGameCard({ moduleId, icon: Icon }: ComingSoonGameCardProps) {
  const { t } = useTranslation()
  return (
    <Box sx={{ display: 'flex', gap: 1.5, py: 2, borderTop: 1, borderColor: 'divider' }}>
      <Icon aria-hidden sx={{ fontSize: 18, mt: 0.5, color: theme => moduleAccentForModuleId(moduleId, theme) }} />
      <Box>
        <Typography variant="subtitle1" sx={{ mb: 0.5, lineHeight: 1.5 }}>{t(moduleNameKey(moduleId))}</Typography>
        <Typography variant="body2" color="textSecondary">
          {t(moduleDescriptionKey(moduleId))}
        </Typography>
      </Box>
    </Box>
  )
}
