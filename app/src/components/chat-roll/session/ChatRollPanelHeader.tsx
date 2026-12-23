import { Box, Typography } from '@mui/material'
import type { ReactNode } from 'react'
import { WorkspaceSectionHeader } from '@/components/chat-roll/chatRollPageStyles'

export function ChatRollPanelHeader({
  icon,
  title,
  action,
  detail,
}: {
  icon: ReactNode
  title: string
  action: ReactNode
  detail?: string
}) {
  return (
    <WorkspaceSectionHeader className="cr-panel-head"
      sx={{ display: 'flex', alignItems: 'center', gap: 1, minHeight: 48 }}
    >
      {icon}
      <Typography component="h2" variant="subtitle1" sx={{ fontWeight: 600 }}>
        {title}
      </Typography>
      {detail && (
        <Typography variant="body2" color="text.secondary" noWrap>
          {detail}
        </Typography>
      )}
      <Box sx={{ ml: 'auto', flexShrink: 0 }}>{action}</Box>
    </WorkspaceSectionHeader>
  )
}
