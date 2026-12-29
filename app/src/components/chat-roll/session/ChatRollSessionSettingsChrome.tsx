import { CloseGlyph as CloseRounded } from '@/components/Icons'
import { Button, Drawer, IconButton, useMediaQuery, Stack, Typography } from '@mui/material'
import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { WorkspaceSectionScrollBody } from '@/components/chat-roll/chatRollPageStyles'

type ChatRollSessionSettingsChromeProps = {
  open: boolean
  keyboard: boolean
  children: ReactNode
  readOnly: boolean
  isDirty: boolean
  saved: boolean
  error: string | null
  onReset: () => void
  onDiscard: () => void
  canSave: boolean
  isSaving: boolean
  onSave: () => void
  onCollapse: () => void
}

export function ChatRollSessionSettingsChrome(props: ChatRollSessionSettingsChromeProps) {
  const { t } = useTranslation()
  const reduce = useMediaQuery('(prefers-reduced-motion: reduce)')
  return (
    <Drawer
      anchor="right"
      transitionDuration={reduce || props.keyboard ? 0 : { enter: 280, exit: 190 }}
      open={props.open}
      onClose={props.onCollapse}
      slotProps={{
        transition: { easing: 'cubic-bezier(0.32, 0.72, 0, 1)' },
        paper: {
          role: 'dialog',
          className: 'cr-settings',
          'aria-modal': true,
          'aria-labelledby': 'roll-settings-title',
          sx: {
            width: 'min(440px, 100%)',
            borderRadius: { xs: 0, sm: '20px 0 0 20px' },
            backgroundImage: 'none',
          },
        },
      }}
    >
      <Stack
        direction="row"
        sx={{
          alignItems: 'center',
          justifyContent: 'space-between',
          px: 2.5,
          py: 1.5,
          borderBottom: 1,
          borderColor: 'divider',
        }}
      >
        <Typography id="roll-settings-title" variant="h6" component="h2">
          {t('chatRoll.settingsTitle')}
        </Typography>
        <IconButton aria-label={t('common.close')} onClick={props.onCollapse}>
          <CloseRounded />
        </IconButton>
      </Stack>
      <WorkspaceSectionScrollBody sx={{ p: 2, overscrollBehavior: 'contain' }}>
        {props.children}
      </WorkspaceSectionScrollBody>
      {!props.readOnly && (
        <Stack
          spacing={1}
          sx={{
            p: 2,
            borderTop: 1,
            borderColor: 'divider',
            pb: 'max(16px, env(safe-area-inset-bottom))',
          }}
        >
          <Typography
            variant="caption"
            color={props.error ? 'error' : 'text.secondary'}
            role="status"
          >
            {props.error ??
              t(
                props.isSaving
                  ? 'chatRoll.loadingSettings'
                  : props.isDirty
                    ? 'chatRoll.settingsUnsaved'
                    : props.saved
                      ? 'chatRoll.settingsSaved'
                      : 'chatRoll.autoSaved',
              )}
          </Typography>
          {props.error && (
            <Button onClick={props.onDiscard}>{t('chatRoll.discardChanges')}</Button>
          )}
          <Stack direction="row" spacing={1}>
            <Button disabled={props.isSaving} color="inherit" onClick={props.onReset}>
              {t('chatRoll.resetDraw')}
            </Button>
            <Button
              fullWidth
              variant="contained"
              disabled={(props.isDirty && !props.canSave) || props.isSaving}
              onClick={props.isDirty ? props.onSave : props.onCollapse}
            >
              {props.isSaving
                ? t('common.saving')
                : props.isDirty
                  ? t('common.save')
                  : t('chatRoll.finishSettings')}
            </Button>
          </Stack>
        </Stack>
      )}
    </Drawer>
  )
}
