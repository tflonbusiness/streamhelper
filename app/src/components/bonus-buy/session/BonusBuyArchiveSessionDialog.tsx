import { ArchiveGlyph as ArchiveIcon } from '@/components/Icons'
import { useTranslation } from 'react-i18next'
import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Typography,
} from '@mui/material'
import { styled } from '@mui/material/styles'
import type { BonusBuyRecord } from '@/api/bonus-buy'
import { useNotification } from '@/context/NotificationContext'
import { useArchiveBonusBuySession } from '@/queries/use-bonus-buy'

type BonusBuyArchiveSessionDialogProps = {
  accountId: number
  bonusBuyId: number
  record: BonusBuyRecord | null
  open: boolean
  onClose: () => void
}

const StyledDescription = styled(Typography)(({ theme }) => ({
  color: theme.palette.text.secondary,
}))

const StyledDialogActions = styled(DialogActions)(({ theme }) => ({
  paddingLeft: theme.spacing(3),
  paddingRight: theme.spacing(3),
  paddingBottom: theme.spacing(2),
}))

export const BonusBuyArchiveSessionDialog = (
  props: BonusBuyArchiveSessionDialogProps,
) => {
  const { t } = useTranslation()
  const { showSuccess, showError } = useNotification()
  const archiveMutation = useArchiveBonusBuySession(
    props.accountId,
    props.bonusBuyId,
  )

  const handleClose = () => {
    if (archiveMutation.isPending) {
      return
    }

    props.onClose()

    if (!archiveMutation.isPending) {
      archiveMutation.reset()
    }
  }

  const handleArchive = () => {
    if (!props.record) {
      return
    }

    archiveMutation.mutate(undefined, {
      onSuccess: () => {
        showSuccess(t('bonusBuy.sessionArchived'))
        handleClose()
        archiveMutation.reset()
      },
      onError: (error) => {
        showError(
          error instanceof Error ? error.message : t('bonusBuy.couldNotArchiveSession'),
        )
      },
    })
  }

  return (
    <Dialog open={props.open} onClose={handleClose} maxWidth="xs" fullWidth>
      <DialogTitle>{t('bonusBuy.archiveSessionTitle')}</DialogTitle>
      <DialogContent>
        <StyledDescription variant="body2">
          {t('bonusBuy.archiveSessionListIntro', {
            name: props.record?.name ?? '',
          })}
          {' '}
          {t('bonusBuy.archiveSessionListOutro')}
        </StyledDescription>
      </DialogContent>
      <StyledDialogActions>
        <Button type="button" variant="outlined" onClick={handleClose}>
          {t('common.cancel')}
        </Button>
        <Button
          type="button"
          variant="contained"
          color="primary"
          startIcon={<ArchiveIcon fontSize="small" aria-hidden />}
          onClick={() => void handleArchive()}
          loading={archiveMutation.isPending}
          loadingPosition="start"
          disabled={!props.record}
        >
          {t('common.archive')}
        </Button>
      </StyledDialogActions>
    </Dialog>
  )
}
