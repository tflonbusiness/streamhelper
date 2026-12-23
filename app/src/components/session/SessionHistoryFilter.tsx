import { ToggleButton, ToggleButtonGroup } from '@mui/material'
import { useTranslation } from 'react-i18next'
import { colors } from '@/theme/colors'

type ArchivedFilter = 'false' | 'true' | 'all'

type SessionHistoryFilterProps = {
  value: ArchivedFilter
  onChange: (value: ArchivedFilter) => void
}

export function SessionHistoryFilter({ value, onChange }: SessionHistoryFilterProps) {
  const { t } = useTranslation()

  return (
    <ToggleButtonGroup
      exclusive
      aria-label={t('common.show')}
      value={value}
      onChange={(_, next: ArchivedFilter | null) => {
        if (next !== null) onChange(next)
      }}
      sx={{
        p: 0.5,
        bgcolor: colors.neutral[900],
        borderRadius: '14px',
        width: { xs: '100%', sm: 'auto' },
        maxWidth: '100%',
        '& .MuiToggleButtonGroup-grouped.MuiToggleButton-root': {
          border: 0,
          borderRadius: '10px',
          m: 0,
          px: { xs: 1, sm: 1.5 },
          py: 0.5,
          minHeight: { xs: 36, sm: 32 },
          flex: '1 1 auto',
          fontSize: '0.8125rem',
          fontWeight: 500,
          textTransform: 'none',
          lineHeight: 1.25,
          color: 'text.secondary',
          transition: 'background-color 150ms ease-out, color 150ms ease-out',
          '&.Mui-selected': { bgcolor: colors.neutral[800], color: 'primary.light' },
        },
      }}
    >
      <ToggleButton value="false">{t('common.active')}</ToggleButton>
      <ToggleButton value="true">{t('common.archived')}</ToggleButton>
      <ToggleButton value="all">{t('common.all')}</ToggleButton>
    </ToggleButtonGroup>
  )
}
