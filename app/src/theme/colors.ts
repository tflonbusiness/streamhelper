import { alpha, type SxProps, type Theme } from '@mui/material/styles'

export const colors = {
  neutral: {
    950: '#101216',
    900: '#1B1E25',
    850: '#242832',
    800: '#303541',
    700: '#414856',
    500: '#788394',
    400: '#929DB1',
    300: '#C2CAD9',
    100: '#F2F4F8',
  },
  widget: {
    apricot: '#FFB761',
    lilac: '#C3A4FF',
    sky: '#55D5FF',
    rose: '#FF92B6',
    lemon: '#F6E45C',
    turquoise: '#48E6C5',
  },
  logo: '#FFA348',
  brand: {
    600: '#3894F5',
    500: '#71BFFF',
    400: '#A1D5FF',
  },
  success: {
    500: '#47D5A0',
    400: '#78E5B8',
  },
  live: {
    500: '#58E1AE',
  },
  error: {
    500: '#FF858C',
    600: '#F45561',
  },
  warning: {
    500: '#FFBA65',
  },
  info: {
    500: '#62C5F7',
    400: '#91D9FF',
  },
  purple: {
    500: '#AE96FF',
    400: '#C7B5FF',
  },
} as const

export const cardSx: SxProps<Theme> = {
  bgcolor: 'background.paper',
  border: '1px solid',
  borderColor: 'divider',
  borderRadius: '20px',
}

export const inputFieldSx: SxProps<Theme> = {
  '& .MuiOutlinedInput-root': {
    bgcolor: 'background.default',
  },
}

/** Native date/time picker icon visibility on dark backgrounds (WebKit). */
export const datetimeLocalFieldSx: SxProps<Theme> = {
  ...inputFieldSx,
  '& .MuiOutlinedInput-input[type="datetime-local"]': {
    colorScheme: 'dark',
    paddingRight: 4,
  },
  '& .MuiOutlinedInput-input[type="datetime-local"]::-webkit-calendar-picker-indicator': {
    cursor: 'pointer',
    filter: 'invert(0.92)',
    opacity: 0.92,
  },
}

export function toneChipSx(color: string): SxProps<Theme> {
  return {
    height: 24,
    fontSize: '0.75rem',
    fontWeight: 500,
    bgcolor: alpha(color, 0.12),
    color,
    border: '1px solid',
    borderColor: alpha(color, 0.16),
  }
}

export function mutedChipSx(theme: Theme): SxProps<Theme> {
  return {
    height: 24,
    fontSize: '0.75rem',
    fontWeight: 500,
    bgcolor: alpha(theme.palette.text.primary, 0.06),
    color: theme.palette.text.secondary,
    border: '1px solid',
    borderColor: alpha(theme.palette.text.primary, 0.1),
  }
}
