import { Button, Dialog, DialogTitle, DialogContent, DialogActions, Grid, Stack, TextField, Typography } from '@mui/material'
import PlaylistPlayOutlinedIcon from '@mui/icons-material/PlaylistPlayOutlined'
import SensorsIcon from '@mui/icons-material/Sensors'
import LibraryMusicOutlinedIcon from '@mui/icons-material/LibraryMusicOutlined'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import type { MediaInteractiveItem } from '@/api/media-interactive'
import { SectionDivider, SectionHeader } from '@/components/SectionHeader'
import { useNotification } from '@/context/NotificationContext'
import { MediaInteractiveNowPlayingHero } from '@/components/media-interactive/media-interactive-page/MediaInteractiveNowPlayingHero'
import { MediaInteractiveQueueItemRow } from '@/components/media-interactive/media-interactive-page/MediaInteractiveQueueItemRow'
import { MediaInteractiveListEmptyState } from '@/components/media-interactive/media-interactive-page/MediaInteractiveListEmptyState'
import { MediaInteractiveStaffAddForm } from '@/components/media-interactive/media-interactive-page/MediaInteractiveStaffAddForm'
import {
  StyledCard,
  StyledCardContent,
  StyledContentStack,
  StyledSubsectionLabel,
  StyledSubsectionStack,
} from '@/components/media-interactive/media-interactive-page/media-interactive-page-styles'
import { useMediaInteractiveMutations } from '@/queries/use-media-interactive'

type MediaInteractiveWorkspaceSectionProps = {
  youtubeFallback: boolean
  onOpenSettings: () => void
  provider: MediaInteractiveItem['provider']
  accountId: number
  queueItems: MediaInteractiveItem[]
  backupItems: MediaInteractiveItem[]
  nowPlaying: MediaInteractiveItem | null | undefined
  paused: boolean
}

export function MediaInteractiveWorkspaceSection({
  youtubeFallback,
  onOpenSettings,
  provider,
  accountId,
  queueItems,
  backupItems,
  nowPlaying,
  paused,
}: MediaInteractiveWorkspaceSectionProps) {
  const { t } = useTranslation()
  const { showSuccess, showError, showNotification } = useNotification()
  const mutations = useMediaInteractiveMutations(accountId)

  const [pending, setPending] = useState<MediaInteractiveItem | null>(null)
  const [link, setLink] = useState('')
  const openPending = (item: MediaInteractiveItem) => {
    setPending(item)
    setLink(item.trackId === 'pending' || item.rejectReason === 'player_unavailable' ? '' : item.trackUrl)
  }
  const onError = (error: Error) => {
    const key = /^[a-z_]+$/.test(error.message) ? error.message : 'unknown'
    showError(t('mediaInteractive.rejectedReason.' + key, { defaultValue: t('mediaInteractive.addError') }))
  }

  const [staffUrl, setStaffUrl] = useState('')
  const [staffTarget, setStaffTarget] = useState<'queue' | 'backup'>('queue')

  const reorder = (list: MediaInteractiveItem[], listKind: 'queue' | 'backup') => {
    return (from: number, to: number) => {
      if (to < 0 || to >= list.length) return
      const ids = [...list.map((i) => i.id)]
      const [removed] = ids.splice(from, 1)
      ids.splice(to, 0, removed)
      void mutations.reorder.mutateAsync({ listKind, orderedIds: ids })
    }
  }

  const handleStaffAdd = () => {
    const url = staffUrl.trim()
    if (!url) return
    mutations.staffEnqueue.mutate({ url, listKind: staffTarget }, {
      onSuccess: ({ items }) => {
        setStaffUrl('')
        if (items[0]?.status === 'pending') {
          showNotification(t('mediaInteractive.pending'), 'warning')
          openPending(items[0])
        } else {
          showSuccess(t('mediaInteractive.added'))
        }
      },
      onError,
    })
  }

  return (
    <StyledCard>
      <StyledCardContent>
        <SectionHeader
          title={t('mediaInteractive.workspaceSectionTitle')}
          description={t('mediaInteractive.workspaceSectionDescription')}
          icon={SensorsIcon}
          iconVariant="primary"
          showDivider={false}
        />
        <StyledContentStack>
          <MediaInteractiveNowPlayingHero
            nowPlaying={nowPlaying}
            paused={paused}
            onTogglePause={() => void mutations.pause.mutateAsync(!paused)}
            onSkip={() => void mutations.skip.mutateAsync()}
          />

          <MediaInteractiveStaffAddForm
            onOpenSettings={onOpenSettings}
            provider={provider}
            url={staffUrl}
            target={staffTarget}
            disabled={mutations.staffEnqueue.isPending}
            onUrlChange={setStaffUrl}
            onTargetChange={setStaffTarget}
            onSubmit={handleStaffAdd}
          />

          <SectionDivider sx={{ my: 0, mx: { xs: -2, sm: -3 } }} />

          <Grid container spacing={3} sx={{ alignItems: 'flex-start' }}>
            <Grid size={{ xs: 12, lg: 6 }}>
              <StyledSubsectionStack>
                <StyledSubsectionLabel>
                  {t('mediaInteractive.orderQueue')}
                </StyledSubsectionLabel>
                {queueItems.length === 0 ? (
                  <MediaInteractiveListEmptyState
                    icon={PlaylistPlayOutlinedIcon}
                    title={t('mediaInteractive.queueEmpty')}
                    description={t('mediaInteractive.queueEmptyHint')}
                  />
                ) : (
                  queueItems.map((item, index) => (
                    <MediaInteractiveQueueItemRow
                      key={item.id}
                      onConfirm={() => openPending(item)}
                      item={item}
                      disableUp={index === 0}
                      disableDown={index === queueItems.length - 1}
                      onMoveUp={() =>
                        reorder(queueItems, 'queue')(index, index - 1)
                      }
                      onMoveDown={() =>
                        reorder(queueItems, 'queue')(index, index + 1)
                      }
                      onRemove={() => void mutations.remove.mutateAsync(item.id)}
                    />
                  ))
                )}
              </StyledSubsectionStack>
            </Grid>
            <Grid size={{ xs: 12, lg: 6 }}>
              <StyledSubsectionStack>
                <StyledSubsectionLabel>
                  {t('mediaInteractive.backupList')}
                </StyledSubsectionLabel>
                {backupItems.length === 0 ? (
                  <MediaInteractiveListEmptyState
                    icon={LibraryMusicOutlinedIcon}
                    title={t('mediaInteractive.backupEmpty')}
                    description={t('mediaInteractive.backupEmptyHint')}
                  />
                ) : (
                  backupItems.map((item, index) => (
                    <MediaInteractiveQueueItemRow
                      key={item.id}
                      onConfirm={() => openPending(item)}
                      item={item}
                      disableUp={index === 0}
                      disableDown={index === backupItems.length - 1}
                      onMoveUp={() =>
                        reorder(backupItems, 'backup')(index, index - 1)
                      }
                      onMoveDown={() =>
                        reorder(backupItems, 'backup')(index, index + 1)
                      }
                      onRemove={() => void mutations.remove.mutateAsync(item.id)}
                    />
                  ))
                )}
              </StyledSubsectionStack>
            </Grid>
          </Grid>
        </StyledContentStack>
      </StyledCardContent>
      <Dialog open={!!pending} onClose={() => setPending(null)} fullWidth maxWidth="xs">
        <DialogTitle>{t('mediaInteractive.pending')}</DialogTitle>
        <DialogContent>
          <Stack spacing={2}>
            <Typography sx={{ overflowWrap: 'anywhere' }}>{pending?.title}</Typography>
            <Typography color="text.secondary" variant="body2">
              {t(pending?.rejectReason === 'player_unavailable'
                ? 'mediaInteractive.playerUnavailable' : 'mediaInteractive.pendingHelp')}
            </Typography>
            {pending?.provider === 'yandex' && youtubeFallback && (
              <Typography variant="body2">{t('mediaInteractive.allowReplacement')}</Typography>
            )}
            <Button component="a" href={pending?.trackUrl} target="_blank" rel="noopener noreferrer" variant="outlined">
              {t('mediaInteractive.openService', {
                service: pending?.provider === 'yandex' ? t('mediaInteractive.yandex') : 'YouTube',
              })}
            </Button>
            <TextField size="small" label={t('mediaInteractive.trackLink')}
              value={link} onChange={(event) => setLink(event.target.value)} />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setPending(null)}>{t('common.cancel')}</Button>
          <Button variant="contained" disabled={!link.trim() || mutations.confirm.isPending}
            onClick={() => pending && mutations.confirm.mutate({ itemId: pending.id, url: link }, {
              onSuccess: () => { setPending(null); showSuccess(t('mediaInteractive.added')) },
              onError,
            })}>
            {t('mediaInteractive.confirmTrack')}
          </Button>
        </DialogActions>
      </Dialog>
    </StyledCard>
  )
}
