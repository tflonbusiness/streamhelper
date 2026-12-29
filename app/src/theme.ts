import {ExpandGlyph,CloseGlyph,WarningGlyph,InfoGlyph,FailedGlyph,SuccessGlyph,CheckedGlyph,EmptyGlyph} from '@/components/Icons'
import { createElement as element } from 'react'
import { createTheme, alpha } from '@mui/material/styles'
import { colors } from './theme/colors'
import { appScrollbarGlobalStyles } from './theme/scrollbar'

export { cardSx, colors, inputFieldSx, mutedChipSx, toneChipSx } from './theme/colors'

export const theme = createTheme({
  palette: {
    mode: 'dark',
    primary: {
      main: colors.brand[500],
      light: colors.brand[400],
      dark: colors.brand[600],
      contrastText: colors.neutral[950],
    },
    secondary: {
      main: colors.neutral[500],
      light: colors.neutral[400],
      dark: colors.neutral[700],
    },
    success: {
      main: colors.success[500],
      light: colors.success[400],
      contrastText: colors.neutral[950],
    },
    error: {
      main: colors.error[500],
      dark: colors.error[600],
      contrastText: colors.neutral[950],
    },
    warning: {
      main: colors.warning[500],
      contrastText: colors.neutral[950],
    },
    info: {
      main: colors.info[500],
      light: colors.info[400],
      contrastText: colors.neutral[950],
    },
    background: {
      default: colors.neutral[950],
      paper: colors.neutral[850],
    },
    divider: alpha(colors.neutral[100], 0.08),
    text: {
      primary: colors.neutral[100],
      secondary: colors.neutral[300],
      disabled: alpha(colors.neutral[400], 0.5),
    },
    action: {
      hover: alpha(colors.neutral[100], 0.05),
      selected: alpha(colors.brand[500], 0.12),
      disabled: alpha(colors.neutral[100], 0.25),
    },
  },
  shape: {
    borderRadius: 12,
  },
  typography: {
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", system-ui, sans-serif',
    h6: { fontSize: '1.125rem', fontWeight: 600 },
    caption: { color: colors.neutral[400], lineHeight: 1.5 },
    subtitle1: { fontWeight: 500 },
    button: { fontWeight: 500, letterSpacing: 0 },
  },
  components: {
    MuiSelect:{defaultProps:{IconComponent:ExpandGlyph}},
    MuiCheckbox:{defaultProps:{icon:element(EmptyGlyph),checkedIcon:element(CheckedGlyph,{weight:'fill'})}},

    MuiCssBaseline: {
      styleOverrides: (theme) => ({
        body: {
          fontVariantNumeric: 'tabular-nums',
          backgroundColor: colors.neutral[950],
        },
        'input[type="date"], input[type="datetime-local"], input[type="time"]': {
          colorScheme: 'dark',
        },
        'input[type="date"]::-webkit-calendar-picker-indicator, input[type="datetime-local"]::-webkit-calendar-picker-indicator, input[type="time"]::-webkit-calendar-picker-indicator':
          {
            cursor: 'pointer',
            filter: 'invert(0.92)',
            opacity: 0.92,
          },
        'a:focus-visible, button:focus-visible, .MuiButtonBase-root.Mui-focusVisible': {
          outline: `2px solid ${colors.brand[400]}`,
          outlineOffset: -2,
        },
        ...appScrollbarGlobalStyles(theme),
      }),
    },
    MuiCard: {
      defaultProps: {
        elevation: 0,
      },
      styleOverrides: {
        root: {
          borderRadius: 16,
          backgroundImage: 'none',
          border: `1px solid ${alpha(colors.neutral[100], 0.08)}`,
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          backgroundImage: 'none',
        },
      },
    },
    MuiSwitch: {
      styleOverrides: {
        root: {
          width: 44,
          height: 26,
          padding: 0,
          margin: '4px 8px',
          overflow: 'visible',
          '& .MuiSwitch-switchBase': {
            padding: 3,
            color: '#fff',
            transition: 'transform 180ms ease-out',
            '&.Mui-checked': {
              transform: 'translateX(18px)',
              color: '#fff',
              '& + .MuiSwitch-track': { backgroundColor: colors.success[500], opacity: 1 },
            },
            '&.Mui-disabled': { opacity: 0.5 },
            '&.Mui-disabled + .MuiSwitch-track': { opacity: 0.4 },
            '&.Mui-focusVisible': { outlineOffset: 1 },
          },
          '& .MuiSwitch-thumb': { width: 20, height: 20 },
          '& .MuiSwitch-track': {
            borderRadius: 16,
            backgroundColor: colors.neutral[700],
            opacity: 1,
            transition: 'background-color 180ms ease-out',
          },
          '&.MuiSwitch-sizeSmall': {
            width: 36,
            height: 22,
            '& .MuiSwitch-thumb': { width: 16, height: 16 },
            '& .MuiSwitch-switchBase.Mui-checked': { transform: 'translateX(14px)' },
          },
        },
      },
    },
    MuiTooltip: {
      defaultProps: { enterDelay: 380, enterNextDelay: 0, leaveDelay: 50 },
    },
    MuiIconButton: {
      styleOverrides: {
        root: {
          '@media (pointer: coarse)': { minWidth: 44, minHeight: 44 },
          '@media (prefers-reduced-motion: no-preference)': {
            transition:
              'transform 120ms cubic-bezier(0.23,1,0.32,1), background-color 150ms ease',
            '&:active:not(.Mui-disabled)': { transform: 'scale(0.96)' },
          },
        },
      },
    },
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: {
        root: ({ theme }) => ({
          textTransform: 'none',
          borderRadius: 10,
          fontWeight: 600,
          '&.MuiButton-sizeMedium': { minHeight: 40 },
          '&.MuiButton-sizeSmall': { minHeight: 32, paddingInline: 12 },
          transition:
            'transform 120ms cubic-bezier(0.23,1,0.32,1), background-color 150ms ease, color 150ms ease, border-color 150ms ease',
          '@media (prefers-reduced-motion: no-preference)': {
            '&:active:not(.Mui-disabled)': { transform: 'scale(0.97)' },
          },
          '@media (pointer: coarse)': {
            '&.MuiButton-sizeSmall, &.MuiButton-sizeMedium': { minHeight: 44 },
          },
          '&.MuiButton-outlined.MuiButton-colorPrimary': {
            color: colors.neutral[300],
            borderColor: alpha(colors.neutral[100], 0.18),
            '@media (hover: hover) and (pointer: fine)': {
              '&:hover': {
                color: colors.neutral[100],
                backgroundColor: alpha(colors.neutral[100], 0.06),
              },
            },
            '&.Mui-disabled': { color: alpha(colors.neutral[100], 0.38) },
          },
          '&.MuiButton-contained.MuiButton-colorPrimary': {
            boxShadow: 'none',
            '@media (hover: hover) and (pointer: fine)': {
              '&:hover:not(.Mui-disabled)': {
                boxShadow: 'none',
                backgroundColor: theme.palette.primary.light,
              },
            },
          },
        }),
      },
    },
    MuiListItemButton: {
      styleOverrides: {
        root: {
          borderRadius: 16,
          '&.Mui-selected': {
            backgroundColor: alpha(colors.brand[500], 0.12),
            color: colors.brand[400],
            '&:hover': {
              backgroundColor: alpha(colors.brand[500], 0.16),
            },
            '& .MuiTypography-root': {
              fontWeight: 600,
            },
          },
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: {
          fontWeight: 500,
        },
      },
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          backgroundColor: colors.neutral[900],
          '&:hover .MuiOutlinedInput-notchedOutline': {
            borderColor: alpha(colors.neutral[100], 0.16),
          },
        },
        notchedOutline: {
          borderColor: alpha(colors.neutral[100], 0.1),
        },
      },
    },
    MuiDialog: {
      styleOverrides: {
        paper: {
          '&:not(.MuiDialog-paperFullScreen)': { borderRadius: 24 },
          backgroundColor: colors.neutral[850],
          border: `1px solid ${alpha(colors.neutral[100], 0.08)}`,
        },
      },
    },
    MuiAlert: {
      defaultProps:{slots:{closeIcon:CloseGlyph},iconMapping:{success:element(SuccessGlyph),error:element(FailedGlyph),info:element(InfoGlyph),warning:element(WarningGlyph)}},
      styleOverrides: {
        root: {
          border: `1px solid ${alpha(colors.neutral[100], 0.08)}`,
          '&.MuiAlert-standardSuccess': {
            backgroundColor: alpha(colors.success[500], 0.1),
            color: colors.success[400],
          },
          '&.MuiAlert-standardError': {
            backgroundColor: alpha(colors.error[500], 0.1),
            color: colors.error[500],
          },
          '&.MuiAlert-standardInfo': {
            backgroundColor: alpha(colors.info[500], 0.1),
            color: colors.info[400],
          },
          '&.MuiAlert-standardWarning': {
            backgroundColor: alpha(colors.warning[500], 0.1),
            color: colors.warning[500],
          },
        },
      },
    },
    MuiTableCell: {
      styleOverrides: {
        root: {
          fontVariantNumeric: 'tabular-nums',
          borderColor: alpha(colors.neutral[100], 0.06),
        },
        head: {
          color: colors.neutral[300],
          fontWeight: 600,
        },
      },
    },
    MuiTableRow: {
      styleOverrides: {
        root: {
          '&:last-child td': {
            borderBottom: 0,
          },
        },
      },
    },
    MuiSnackbar: {
      styleOverrides: {
        root: {
          '& .MuiAlert-root': {
            boxShadow: `0 8px 32px ${alpha(colors.neutral[950], 0.6)}`,
          },
        },
      },
    },
  },
})
