import { Button, Stack } from '@mui/material'
import LinkRoundedIcon from '@mui/icons-material/LinkRounded'
import ChevronRightRoundedIcon from '@mui/icons-material/ChevronRightRounded'
import OpenInNewRoundedIcon from '@mui/icons-material/OpenInNewRounded'
import { alpha, styled } from '@mui/material/styles'
import { Link } from 'react-router-dom'
import { WidgetSettingsPaletteIcon } from '@/components/widget/WidgetSettingsPaletteIcon'

export type StreamWidgetLayoutActionsProps = {
  settingsLabel: string
  onOpenSettings: () => void
  overlayHref: string | null
  openOverlayLabel: string
  obsLinkLabel: string
  obsOverlayUrl: string
  onCopyObsLink: () => void
}

const ActionGroup = styled(Stack)(({ theme }) => ({
  borderRadius: 16,
  overflow: 'hidden',
  backgroundColor: alpha(theme.palette.text.primary, 0.055),
}))

const StepRow = styled(Button)(({ theme }) => ({
  justifyContent: 'flex-start',
  textAlign: 'left',
  padding: theme.spacing(1, 2),
  lineHeight: 1.5,
  borderRadius: 0,
  color: theme.palette.text.secondary,
  fontWeight: 500,
  '&:hover': { color: theme.palette.text.primary },
  '&.MuiButton-sizeMedium': { minHeight: 48 },
  '&:not(:last-child)': { borderBottom: `1px solid ${theme.palette.divider}` },
  '&:not(.Mui-disabled) .MuiButton-startIcon': { color: theme.palette.primary.main },
  '& .MuiButton-startIcon': { width: 20, justifyContent: 'center', marginLeft: 0, marginRight: theme.spacing(1.5) },
  '& .MuiButton-endIcon': { marginLeft: 'auto', color: theme.palette.text.secondary },
}))

export function StreamWidgetLayoutActions(props: StreamWidgetLayoutActionsProps) {
  return (
    <ActionGroup>
      <StepRow
        type="button"
        fullWidth
        variant="text"
        color="inherit"
        startIcon={<WidgetSettingsPaletteIcon />}
        endIcon={<ChevronRightRoundedIcon aria-hidden />}
        onClick={props.onOpenSettings}
      >
        {props.settingsLabel}
      </StepRow>
      <StepRow
        type="button"
        fullWidth
        variant="text"
        color="inherit"
        startIcon={<LinkRoundedIcon fontSize="small" aria-hidden />}
        disabled={!props.obsOverlayUrl}
        onClick={() => void props.onCopyObsLink()}
      >
        {props.obsLinkLabel}
      </StepRow>
      <StepRow
        fullWidth
        variant="text"
        color="inherit"
        disabled={!props.overlayHref}
        startIcon={<OpenInNewRoundedIcon fontSize="small" aria-hidden />}
        {...(props.overlayHref
          ? {
              component: Link,
              to: props.overlayHref,
              target: '_blank',
              rel: 'noopener noreferrer',
            }
          : { type: 'button' })}
      >
        {props.openOverlayLabel}
      </StepRow>
    </ActionGroup>
  )
}
