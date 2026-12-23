import Box from '@mui/material/Box'
import { useTranslation } from 'react-i18next'
import { StatusToneChip, statusBadgeColors } from '@/components/StatusToneChip'

export function LiveStatusChip() {
  const { t } = useTranslation()

  return (
    <StatusToneChip
      label={t('common.live')}
      color={statusBadgeColors.live}
      icon={
        <Box
          component="span"
          aria-hidden
          sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: statusBadgeColors.live }}
        />
      }
    />
  )
}
