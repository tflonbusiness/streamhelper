import Box from '@mui/material/Box'
import Grid from '@mui/material/Grid'
import Typography from '@mui/material/Typography'
import { useTranslation } from 'react-i18next'
import { ComingSoonGameCard } from '@/components/modules/ComingSoonGameCard'
import { COMING_SOON_WIDGET_CATALOG } from '@/lib/modules'

export function ModulesComingSoonSection() {
  const { t } = useTranslation()
  return (
    <Box component="section" aria-labelledby="modules-coming-soon-title" sx={{ pt: 1 }}>
      <Typography id="modules-coming-soon-title" variant="h6" component="h2">
        {t('modules.comingSoonSectionTitle')}
      </Typography>
      <Typography variant="body2" color="textSecondary" sx={{ mt: 0.5, mb: 2 }}>
        {t('modules.comingSoonSectionDescription')}
      </Typography>
      <Grid container spacing={2}>
        {COMING_SOON_WIDGET_CATALOG.map((module) => (
          <Grid key={module.id} size={{ xs: 12, sm: 6, lg: 4, xl: 3 }}>
            <ComingSoonGameCard moduleId={module.id} icon={module.icon} />
          </Grid>
        ))}
      </Grid>
    </Box>
  )
}
