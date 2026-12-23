import {
  Box,
  Button,
  IconButton,
  Stack,
  Typography,
} from '@mui/material'
import ArrowDownwardIcon from '@mui/icons-material/ArrowDownward'
import ArrowUpwardIcon from '@mui/icons-material/ArrowUpward'
import CloseIcon from '@mui/icons-material/Close'
import { styled } from '@mui/material/styles'
import { useTranslation } from 'react-i18next'
import { formatDuration, type MediaInteractiveItem } from '@/api/media-interactive'

type MediaInteractiveQueueItemRowProps = {
  item: MediaInteractiveItem
  onConfirm: () => void
  onRemove: () => void
  onMoveUp: () => void
  onMoveDown: () => void
  disableUp: boolean
  disableDown: boolean
}

const StyledRow = styled(Stack)(({ theme }) => ({
  flexDirection: 'row',
  alignItems: 'center',
  gap: theme.spacing(1),
  paddingTop: theme.spacing(1),
  paddingBottom: theme.spacing(1),
  borderBottom: '1px solid',
  borderColor: theme.palette.divider,
  '&:last-child': {
    borderBottom: 'none',
    paddingBottom: 0,
  },
}))

const StyledMeta = styled(Typography)(({ theme }) => ({
  color: theme.palette.text.secondary,
}))

export function MediaInteractiveQueueItemRow({
  item,
  onConfirm,
  onRemove,
  onMoveUp,
  onMoveDown,
  disableUp,
  disableDown,
}: MediaInteractiveQueueItemRowProps) {
  const { t } = useTranslation()

  return (
    <StyledRow>
      <Box sx={{ flex: 1, minWidth: 0 }}>
        <Typography variant="body2" sx={{ fontWeight: 600 }} noWrap>
          {item.title}
        </Typography>
        <StyledMeta variant="caption">
          {item.provider === 'yandex' ? t('mediaInteractive.yandex') : 'YouTube'} · {item.requesterNick}
          {item.durationSeconds > 0 ? ` · ${formatDuration(item.durationSeconds)}` : ''}
          {item.pointsCharged > 0 ? ` · ${item.pointsCharged} pts` : ''}
        </StyledMeta>
        {item.status === 'pending' && (
          <Button size="small" color="warning" sx={{ display: 'block', px: 0 }} onClick={onConfirm}>
            {t(item.rejectReason === 'player_unavailable' ? 'mediaInteractive.replace' : 'mediaInteractive.pending')}
          </Button>
        )}
      </Box>
      <IconButton
        size="small"
        disabled={disableUp}
        onClick={onMoveUp}
        aria-label="Move up"
      >
        <ArrowUpwardIcon fontSize="small" />
      </IconButton>
      <IconButton
        size="small"
        disabled={disableDown}
        onClick={onMoveDown}
        aria-label="Move down"
      >
        <ArrowDownwardIcon fontSize="small" />
      </IconButton>
      <IconButton
        size="small"
        color="error"
        onClick={onRemove}
        aria-label="Remove"
      >
        <CloseIcon fontSize="small" />
      </IconButton>
    </StyledRow>
  )
}
