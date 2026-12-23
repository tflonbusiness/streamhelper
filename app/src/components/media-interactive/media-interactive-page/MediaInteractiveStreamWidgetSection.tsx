import { useTranslation } from 'react-i18next'
import { StreamWidgetSection } from '@/components/StreamWidgetSection'
import { useNotification } from '@/context/NotificationContext'
import {
  buildMediaInteractiveObsOverlayUrl,
  buildMediaInteractiveOverlayPath,
} from '@/lib/media-interactive-overlay-url'

type MediaInteractiveStreamWidgetSectionProps = {
  onOpenSettings: () => void
  accountUcid: string
}

export function MediaInteractiveStreamWidgetSection({
  onOpenSettings,
  accountUcid,
}: MediaInteractiveStreamWidgetSectionProps) {
  const { t } = useTranslation()
  const { showSuccess } = useNotification()

  const overlayHref = buildMediaInteractiveOverlayPath(accountUcid)
  const obsOverlayUrl = buildMediaInteractiveObsOverlayUrl(accountUcid)

  const handleCopyObsLink = async () => {
    await navigator.clipboard.writeText(obsOverlayUrl)
    showSuccess(t('bonusBuy.obsLinkCopied'))
  }

  return (
      <StreamWidgetSection
        title={t('mediaInteractive.streamWidgetTitle')}
        description={t('common.streamWidgetDescription')}
        settingsLabel={t('mediaInteractive.streamWidgetSettingsButton')}
        onOpenSettings={onOpenSettings}
        overlayHref={overlayHref}
        openOverlayLabel={t('mediaInteractive.openOverlay')}
        obsLinkLabel={t('mediaInteractive.obsLink')}
        obsOverlayUrl={obsOverlayUrl}
        onCopyObsLink={() => void handleCopyObsLink()}
      />
  )
}
