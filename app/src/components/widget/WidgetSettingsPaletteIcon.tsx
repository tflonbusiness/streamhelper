import TuneRoundedIcon from '@mui/icons-material/TuneRounded'
import DialogTitle, { type DialogTitleProps } from '@mui/material/DialogTitle'

export function WidgetSettingsPaletteIcon() {
  return <TuneRoundedIcon fontSize="small" aria-hidden />
}

export function WidgetSettingsDialogTitle(props: DialogTitleProps) {
  return <DialogTitle {...props} />
}
