import { useState } from 'react'
import { WorkspaceTabs } from '@/components/WorkspaceTabs'
import { Alert, Box, Button, Grid, Skeleton, Stack, Tooltip, Typography } from '@mui/material'
import { MediaInteractiveSettingsDialog } from '@/components/media-interactive/media-interactive-page/MediaInteractiveSettingsDialog'
import { useTranslation } from 'react-i18next'
import { MediaInteractiveBurnedSection } from '@/components/media-interactive/media-interactive-page/MediaInteractiveBurnedSection'
import { MediaInteractiveRejectedOrdersSection } from '@/components/media-interactive/media-interactive-page/MediaInteractiveRejectedOrdersSection'
import { MediaInteractiveViewerOrdersSection } from '@/components/media-interactive/media-interactive-page/MediaInteractiveViewerOrdersSection'
import { MediaInteractiveStreamWidgetSection } from '@/components/media-interactive/media-interactive-page/MediaInteractiveStreamWidgetSection'
import { MediaInteractiveWorkspaceSection } from '@/components/media-interactive/media-interactive-page/MediaInteractiveWorkspaceSection'
import { ModulePageHeader } from '@/components/ModulePageHeader'
import { ModulePageShell } from '@/components/ModulePageShell'
import { useAuth } from '@/context/AuthContext'
import { useMediaInteractiveQueue } from '@/queries/use-media-interactive'

export function MediaInteractivePage() {
  const { t } = useTranslation()
  const { user } = useAuth()
  const [settingsOpen, setSettingsOpen] = useState(false)

  const accountId = user?.accountId
  const accountUcid = user?.accountUcid

  const [tab, setTab] = useState(0)
  const queue = useMediaInteractiveQueue(accountId, 'queue')
  const backup = useMediaInteractiveQueue(accountId, 'backup')
  const playback = queue.data?.playback
  const health = playback?.overlay
  const failed = queue.isError || backup.isError
  const status =
    !health || queue.isError
      ? t('mediaInteractive.missingStatus')
      : health.obs
        ? t('mediaInteractive.onlineObs')
        : health.preview
          ? t('mediaInteractive.previewObs')
          : t('mediaInteractive.waitingObs')

  return (
    <ModulePageShell moduleId="media-interactive">
      <ModulePageHeader
        moduleId="media-interactive"
        title={t('mediaInteractive.title')}
        description={t('mediaInteractive.description')}
      />
      {accountId !== undefined && accountUcid ? (
        <Stack spacing={2}>
          <MediaInteractiveSettingsDialog
            accountId={accountId}
            open={settingsOpen}
            onClose={() => setSettingsOpen(false)}
          />
          <Stack
            direction={{ xs: 'column', sm: 'row' }}
            spacing={1}
            sx={{ justifyContent: 'space-between', alignItems: { sm: 'center' } }}
          >
            <Box sx={{ width: { xs: '100%', sm: 412 } }}>
              <WorkspaceTabs
                label={t('mediaInteractive.tabAria')}
                value={tab}
                onChange={setTab}
                labels={[
                  t('mediaInteractive.controlTab'),
                  t('common.settings'),
                  t('mediaInteractive.statsTab'),
                ]}
              />
            </Box>
            <Tooltip title={t('mediaInteractive.obsInfo')} describeChild>
              <Typography
                tabIndex={0}
                role="status"
                variant="body2"
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 1,
                  px: 1,
                  color: 'text.secondary',
                }}
              >
                <Box
                  component="span"
                  sx={{
                    flexShrink: 0,
                    width: 8,
                    height: 8,
                    borderRadius: '50%',
                    bgcolor: queue.isError
                      ? 'error.main'
                      : health?.obs
                        ? 'success.main'
                        : 'warning.main',
                  }}
                />
                {status}
              </Typography>
            </Tooltip>
          </Stack>
          {health?.recentlyFailed && !queue.isError && (
            <Alert severity="warning">{t('mediaInteractive.recentFailure')}</Alert>
          )}
          <Box hidden={tab !== 0}>
            <Grid container spacing={2}>
              <Grid size={{ xs: 12, lg: 8 }}>
                {failed && (
                  <Alert
                    severity="error"
                    sx={{ mb: 2 }}
                    action={
                      <Button
                        size="small"
                        onClick={() => {
                          if (queue.isError) void queue.refetch()
                          if (backup.isError) void backup.refetch()
                        }}
                      >
                        {t('mediaInteractive.retryQueue')}
                      </Button>
                    }
                  >
                    {t('mediaInteractive.queueProblem')}
                  </Alert>
                )}
                {queue.data && backup.data && playback ? (
                  <MediaInteractiveWorkspaceSection
                    youtubeFallback={playback.settings.youtubeFallback ?? true}
                    onOpenSettings={() => setSettingsOpen(true)}
                    provider={playback.settings.musicProvider}
                    accountId={accountId}
                    queueItems={queue.data.items}
                    backupItems={backup.data.items}
                    nowPlaying={playback.nowPlaying}
                    paused={playback.settings.playbackPaused}
                  />
                ) : (
                  !failed && <Skeleton variant="rounded" height={320} />
                )}
              </Grid>
              <Grid size={{ xs: 12, lg: 4 }}>
                <MediaInteractiveStreamWidgetSection
                  onOpenSettings={() => setSettingsOpen(true)}
                  accountUcid={accountUcid}
                />
              </Grid>
            </Grid>
          </Box>
          <Box hidden={tab !== 1}>
            <Button sx={{ mb: 2 }} variant="outlined" onClick={() => setSettingsOpen(true)}>
              {t('mediaInteractive.streamWidgetSettingsButton')}
            </Button>
            <MediaInteractiveViewerOrdersSection accountId={accountId} />
          </Box>
          {tab === 2 && (
            <Grid container spacing={2}>
              <Grid size={{ xs: 12, lg: 6 }}>
                <MediaInteractiveBurnedSection accountId={accountId} />
              </Grid>
              <Grid size={{ xs: 12, lg: 6 }}>
                <MediaInteractiveRejectedOrdersSection accountId={accountId} />
              </Grid>
            </Grid>
          )}
        </Stack>
      ) : null}
    </ModulePageShell>
  )
}
