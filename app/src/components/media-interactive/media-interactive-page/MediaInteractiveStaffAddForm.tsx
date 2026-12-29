import { CreateGlyph as AddIcon } from '@/components/Icons'
import {
  Button,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  TextField,
  Typography,
} from '@mui/material'
import { styled } from '@mui/material/styles'
import { useTranslation } from 'react-i18next'
import { inputFieldSx } from '@/theme/colors'

type MediaInteractiveStaffAddFormProps = {
  onOpenSettings: () => void
  provider: 'youtube' | 'yandex'
  url: string
  target: 'queue' | 'backup'
  disabled?: boolean
  onUrlChange: (url: string) => void
  onTargetChange: (target: 'queue' | 'backup') => void
  onSubmit: () => void
}

const StyledFormRoot = styled(Stack)({
  container: 'add-track / inline-size',
})

const StyledFormRow = styled(Stack)(({ theme }) => ({
  display: 'grid',
  gridTemplateColumns: 'minmax(0, 1fr) 160px auto',
  gap: theme.spacing(1.5),
  '@container add-track (max-width: 520px)': {
    gridTemplateColumns: 'minmax(0, 1fr) auto',
    '& > :first-child': { gridColumn: '1 / -1' },
  },
  '@container add-track (max-width: 288px)': {
    gridTemplateColumns: 'minmax(0, 1fr)',
  },
}))

export function MediaInteractiveStaffAddForm({
  onOpenSettings,
  provider,
  url,
  target,
  disabled,
  onUrlChange,
  onTargetChange,
  onSubmit,
}: MediaInteractiveStaffAddFormProps) {
  const { t } = useTranslation()

  return (
    <StyledFormRoot>
      <StyledFormRow>
        <TextField
          size="small"
          label={t('mediaInteractive.trackInput')}
          placeholder={t('mediaInteractive.trackExample')}
          value={url}
          onChange={(e) => onUrlChange(e.target.value)}
          disabled={disabled}
          sx={inputFieldSx}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && url.trim()) {
              e.preventDefault()
              onSubmit()
            }
          }}
        />
        <FormControl size="small" disabled={disabled}>
          <InputLabel id="media-interactive-staff-target-label">
            {t('mediaInteractive.staffTarget')}
          </InputLabel>
          <Select
            labelId="media-interactive-staff-target-label"
            label={t('mediaInteractive.staffTarget')}
            value={target}
            onChange={(e) =>
              onTargetChange(e.target.value as 'queue' | 'backup')
            }
          >
            <MenuItem value="queue">{t('mediaInteractive.toQueue')}</MenuItem>
            <MenuItem value="backup">{t('mediaInteractive.toBackup')}</MenuItem>
          </Select>
        </FormControl>
        <Button
          type="button"
          variant="contained"
          disabled={disabled || !url.trim()}
          startIcon={<AddIcon fontSize="small" />}
          onClick={onSubmit}
        >
          {t('mediaInteractive.addTrack')}
        </Button>
      </StyledFormRow>
      <Stack direction="row" sx={{ alignItems: 'center', flexWrap: 'wrap', gap: 1, mt: 1 }}>
        <Typography variant="caption" color="textSecondary">
          {t(provider === 'yandex' ? 'mediaInteractive.yandexHint' : 'mediaInteractive.youtubeHint')}
        </Typography>
        <Button size="small" sx={{ fontSize: 12, py: 0, minHeight: 28 }} onClick={onOpenSettings}>
          {t('mediaInteractive.changeService')}
        </Button>
      </Stack>
    </StyledFormRoot>
  )
}
