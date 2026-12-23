import { Tab, Tabs } from '@mui/material'
import type { ReactNode } from 'react'

export function WorkspaceTabs({
  label,
  labels,
  value,
  onChange,
}: {
  label: string
  labels: ReactNode[]
  value: number
  onChange: (value: number) => void
}) {
  return (
    <Tabs
      aria-label={label}
      value={value}
      onChange={(_, index: number) => onChange(index)}
      variant="fullWidth"
      selectionFollowsFocus
      sx={{
        minHeight: 44,
        bgcolor: 'background.default',
        p: 0.5,
        borderRadius: '14px',
        border: 1,
        borderColor: 'divider',
        '& .MuiTabs-indicator': { display: 'none' },
        '& .MuiTab-root': {
          minWidth: 0,
          minHeight: 44,
          px: 0.5,
          py: 1,
          color: 'text.secondary',
          fontSize: { xs: 12, sm: 14 },
          textTransform: 'none',
          borderRadius: '10px',
          transition: 'background-color 160ms ease, color 160ms ease',
          '&.Mui-focusVisible': { transition: 'none' },
          '&.Mui-selected': { bgcolor: 'background.paper', color: 'text.primary' },
        },
      }}
    >
      {labels.map((title, index) => (
        <Tab key={index} label={title} disableRipple />
      ))}
    </Tabs>
  )
}
