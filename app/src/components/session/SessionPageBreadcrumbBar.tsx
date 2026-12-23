import { useTranslation } from 'react-i18next'
import { moduleSessionPageTitle } from '@/components/ModuleSessionPageHeader'
import type { SvgIconComponent } from '@mui/icons-material'
import Box from '@mui/material/Box'
import { IconTile } from '@/components/IconTile'
import { PageHeaderBreadcrumbs } from '@/components/PageHeader'
import type { ModuleDefinition, ModuleIconVariant } from '@/lib/modules'

type SessionPageBreadcrumbBarProps = {
  module: ModuleDefinition
  /** When false, only the module icon is shown (no title caption). */
  showModuleTitle?: boolean
}

/** Session pages: module accent and breadcrumbs only (no module title/description block). */
export function SessionPageBreadcrumbBar({
  module,
  showModuleTitle = true,
}: SessionPageBreadcrumbBarProps) {
  const { t } = useTranslation()
  return (
    <Box component="header" sx={{ display: 'flex', gap: 1, justifyContent: 'space-between', alignItems: 'center' }}>
      <PageHeaderBreadcrumbs />
      <Box sx={{ display: { xs: 'none', sm: 'flex' }, gap: 1, alignItems: 'center', typography: 'body2', fontWeight: 500, color: 'primary.main' }}>
        {showModuleTitle ? moduleSessionPageTitle(module, t) : null}
        <IconTile icon={module.icon as SvgIconComponent} variant={module.iconVariant as ModuleIconVariant} size="sm" />
      </Box>
    </Box>
  )
}
