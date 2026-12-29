import {PlayGlyph} from '@/components/Icons'
import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  Divider,
  FormControlLabel,
  Switch,
  Slider,
  Stack,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
} from '@mui/material'
import { styled } from '@mui/material/styles'
import { useEffect, useMemo, useState } from 'react'
import { resolveMediaInteractiveObsViewport } from '@/lib/media-interactive-overlay-layout'
import { useTranslation } from 'react-i18next'
import {
  StyledSettingsSection,
  StyledSettingsSectionsRoot,
  StyledSubsectionLabel,
} from '@/components/media-interactive/media-interactive-page/media-interactive-page-styles'
import { WidgetSettingsDialogTitle } from '@/components/widget/WidgetSettingsPaletteIcon'
import { useNotification } from '@/context/NotificationContext'
import { inputFieldSx } from '@/theme/colors'
import {
  useMediaInteractiveMutations,
  useMediaInteractiveSettings,
} from '@/queries/use-media-interactive'

type MediaInteractiveSettingsDialogProps = {
  accountId: number
  open: boolean
  onClose: () => void
}

type SettingsDraft = {
  youtubeFallback: boolean
  musicProvider: 'youtube' | 'yandex'
  volume: number
  showVideo: boolean
  overlayWidth: number
  overlayHeight: number
  audioOverlayWidth: number
}

const StyledField = styled(TextField)(({ theme }) => ({
  '& .MuiOutlinedInput-root': {
    backgroundColor: theme.palette.background.default,
  },
}))

const StyledDialogActions = styled(DialogActions)(({ theme }) => ({
  paddingLeft: theme.spacing(3),
  paddingRight: theme.spacing(3),
  paddingBottom: theme.spacing(2),
}))

function settingsToDraft(
  settings: NonNullable<ReturnType<typeof useMediaInteractiveSettings>['data']>,
): SettingsDraft {
  return {
    musicProvider: settings.musicProvider ?? 'youtube',
    youtubeFallback: settings.youtubeFallback ?? true,
    volume: settings.volume,
    showVideo: settings.showVideo,
    overlayWidth: settings.overlayWidth,
    overlayHeight: settings.overlayHeight,
    audioOverlayWidth: settings.audioOverlayWidth,
  }
}

export function MediaInteractiveSettingsDialog({
  accountId,
  open,
  onClose,
}: MediaInteractiveSettingsDialogProps) {
  const { t } = useTranslation()
  const { showSuccess, showError } = useNotification()
  const { data: settings, isLoading } = useMediaInteractiveSettings(
    open ? accountId : undefined,
  )
  const mutations = useMediaInteractiveMutations(accountId)
  const [draft, setDraft] = useState<SettingsDraft | null>(null)

  useEffect(() => {
    if (!open) {
      setDraft(null)
      return
    }
    if (settings && draft === null) {
      setDraft(settingsToDraft(settings))
    }
  }, [open, settings, draft])

  const obsBrowserSize = useMemo(() => {
    if (!draft?.showVideo) {
      return null
    }
    return resolveMediaInteractiveObsViewport({
      showVideo: true,
      overlayWidth: draft.overlayWidth,
      overlayHeight: draft.overlayHeight,
      audioOverlayWidth: draft.audioOverlayWidth,
      showTrackBar: true,
    })
  }, [draft])

  const handleClose = () => {
    onClose()
  }

  const handleSave = () => {
    if (!draft) return
    mutations.patchSettings.mutate(
      {
        musicProvider: draft.musicProvider,
        youtubeFallback: draft.youtubeFallback,
        volume: draft.volume,
        showVideo: draft.showVideo,
        overlayWidth: draft.overlayWidth,
        overlayHeight: draft.overlayHeight,
        audioOverlayWidth: draft.audioOverlayWidth,
      },
      {
        onSuccess: () => {
          showSuccess(t('mediaInteractive.settingsSaved'))
          handleClose()
        },
        onError: () => {
          showError(t('mediaInteractive.couldNotSaveSettings'))
        },
      },
    )
  }

  const saving = mutations.patchSettings.isPending

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
      <WidgetSettingsDialogTitle>
        {t('mediaInteractive.settings')}
      </WidgetSettingsDialogTitle>
      <DialogContent>
        {isLoading || !draft ? (
          <Typography variant="body2" color="textSecondary">
            {t('common.loading')}
          </Typography>
        ) : (
          <Box
            component="form"
            id="media-interactive-settings-form"
            onSubmit={(e) => {
              e.preventDefault()
              handleSave()
            }}
          >
            <StyledSettingsSectionsRoot>
              <StyledSettingsSection>
                <StyledSubsectionLabel>{t('mediaInteractive.service')}</StyledSubsectionLabel>
                <ToggleButtonGroup
                  exclusive
                  fullWidth
                  size="small"
                  aria-label={t('mediaInteractive.service')}
                  value={draft.musicProvider}
                  onChange={(_, value) => {
                    if (value === 'youtube' || value === 'yandex') {
                      setDraft({ ...draft, musicProvider: value })
                    }
                  }}
                  sx={{
                    '& button': { gap: 1, lineHeight: 1.3, minHeight: 44, px: 1, textTransform: 'none' },
                    '& button.Mui-selected': { color: 'text.primary', bgcolor: 'action.selected' },
                  }}
                >
                  <ToggleButton value="youtube">
                    <Box component="span" sx={{ color: '#ff6269', fontSize: 16 }} aria-hidden><PlayGlyph size={16}/></Box>
                    YouTube
                  </ToggleButton>
                  <ToggleButton value="yandex">
                    <Box component="span" sx={{ color: '#ffce47', fontSize: 20 }} aria-hidden>✦</Box>
                    {t('mediaInteractive.yandex')}
                  </ToggleButton>
                </ToggleButtonGroup>
                <Typography variant="body2" color="textSecondary">
                  {t('mediaInteractive.serviceHint')}
                </Typography>
                {draft.musicProvider === 'yandex' && (
                  <FormControlLabel
                    sx={{ mr: 0 }}
                    control={<Switch checked={draft.youtubeFallback}
                      onChange={(_, checked) => setDraft({ ...draft, youtubeFallback: checked })} />}
                    label={<Typography variant="body2">{t('mediaInteractive.youtubeFallback')}</Typography>}
                  />
                )}
              </StyledSettingsSection>
              <Divider />
              <StyledSettingsSection>
                <StyledSubsectionLabel>
                  {t('mediaInteractive.settingsSectionPlayback')}
                </StyledSubsectionLabel>
                {draft.musicProvider === 'yandex' ? (
                  <Typography variant="body2" color="textSecondary" sx={{ mt: 1 }}>
                    {t('mediaInteractive.yandexPlayback')}
                  </Typography>
                ) : <Stack spacing={1}>
                  <Stack
                    direction="row"
                    sx={{ alignItems: 'baseline', justifyContent: 'space-between' }}
                    spacing={2}
                  >
                    <Typography
                      id="media-interactive-volume-label"
                      variant="body2"
                      component="label"
                    >
                      {t('mediaInteractive.volume')}
                    </Typography>
                    <Typography
                      variant="body2"
                      component="span"
                      sx={{
                        fontWeight: 600,
                        fontVariantNumeric: 'tabular-nums',
                        color: 'text.primary',
                      }}
                    >
                      {Math.round(draft.volume)}%
                    </Typography>
                  </Stack>
                  <Slider
                    aria-labelledby="media-interactive-volume-label"
                    value={draft.volume}
                    min={0}
                    max={100}
                    step={1}
                    onChange={(_, v) =>
                      setDraft((prev) =>
                        prev ? { ...prev, volume: v as number } : prev,
                      )
                    }
                  />
                </Stack>}
              </StyledSettingsSection>

              <Divider />

              <StyledSettingsSection>
                <StyledSubsectionLabel>
                  {t('mediaInteractive.settingsSectionOverlay')}
                </StyledSubsectionLabel>
                <Stack spacing={1}>
                  <ToggleButtonGroup
                    exclusive
                    fullWidth
                    size="small"
                    value={draft.showVideo ? 'video' : 'audio'}
                    onChange={(_, value) => {
                      if (value === 'video' || value === 'audio') {
                        setDraft((prev) =>
                          prev
                            ? { ...prev, showVideo: value === 'video' }
                            : prev,
                        )
                      }
                    }}
                  >
                    <ToggleButton
                      value="video"
                      aria-label={t('mediaInteractive.overlayModeVideo')}
                    >
                      {t('mediaInteractive.overlayModeVideo')}
                    </ToggleButton>
                    <ToggleButton
                      value="audio"
                      aria-label={t('mediaInteractive.overlayModeAudio')}
                    >
                      {t('mediaInteractive.overlayModeAudio')}
                    </ToggleButton>
                  </ToggleButtonGroup>
                  <Typography variant="caption" color="textSecondary">
                    {draft.showVideo
                      ? t('mediaInteractive.overlayModeVideoHint')
                      : t('mediaInteractive.overlayModeAudioHint')}
                  </Typography>
                </Stack>
                {draft.showVideo ? (
                  <Stack spacing={2}>
                    <StyledField
                      label={t('mediaInteractive.width')}
                      type="number"
                      value={draft.overlayWidth}
                      fullWidth
                      onChange={(e) =>
                        setDraft((prev) =>
                          prev
                            ? { ...prev, overlayWidth: Number(e.target.value) }
                            : prev,
                        )
                      }
                    />
                    <StyledField
                      label={t('mediaInteractive.height')}
                      type="number"
                      value={draft.overlayHeight}
                      fullWidth
                      onChange={(e) =>
                        setDraft((prev) =>
                          prev
                            ? { ...prev, overlayHeight: Number(e.target.value) }
                            : prev,
                        )
                      }
                    />
                    {obsBrowserSize ? (
                      <Typography variant="caption" color="textSecondary">
                        {t('mediaInteractive.overlayObsBrowserSizeHint', {
                          width: obsBrowserSize.width,
                          height: obsBrowserSize.height,
                        })}
                      </Typography>
                    ) : null}
                  </Stack>
                ) : (
                  <StyledField
                    label={t('mediaInteractive.audioWidgetWidth')}
                    type="number"
                    value={draft.audioOverlayWidth}
                    fullWidth
                    onChange={(e) =>
                      setDraft((prev) =>
                        prev
                          ? {
                              ...prev,
                              audioOverlayWidth: Number(e.target.value),
                            }
                          : prev,
                      )
                    }
                    helperText={t('mediaInteractive.audioWidgetWidthHint')}
                    sx={inputFieldSx}
                  />
                )}
              </StyledSettingsSection>
            </StyledSettingsSectionsRoot>
          </Box>
        )}
      </DialogContent>
      <StyledDialogActions>
        <Button type="button" variant="outlined" onClick={handleClose}>
          {t('common.cancel')}
        </Button>
        <Button
          type="submit"
          form="media-interactive-settings-form"
          variant="contained"
          disabled={!draft || saving}
        >
          {saving ? t('common.saving') : t('common.save')}
        </Button>
      </StyledDialogActions>
    </Dialog>
  )
}
