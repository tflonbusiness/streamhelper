import { ForwardGlyph as ChevronRightIcon } from '@/components/Icons'
import Box from '@mui/material/Box'
import Breadcrumbs from '@mui/material/Breadcrumbs'
import Link from '@mui/material/Link'
import Typography from '@mui/material/Typography'
import type { SvgIconComponent } from '@/components/Icons'
import { useTranslation } from 'react-i18next'
import { Link as RouterLink, useLocation } from 'react-router-dom'
import { moduleAccentColor } from '@/lib/module-accent-color'
import { colors } from '@/theme/colors'
import { IconTile } from '@/components/IconTile'
import { useBreadcrumbDynamicLabel } from '@/context/BreadcrumbContext'
import { getBreadcrumbAncestors } from '@/lib/breadcrumbs'
import type { ModuleIconVariant } from '@/lib/modules'

type PageHeaderProps = {
  title: string
  description?: string
  icon?: SvgIconComponent
  iconVariant?: ModuleIconVariant
  action?: React.ReactNode
  showBreadcrumbs?: boolean
  /** When true, breadcrumb row is omitted (e.g. rendered by session chrome). */
  omitBreadcrumbBar?: boolean
  /** Single-line title row; hides description and reduces padding. */
  compact?: boolean
  className?: string
}

export function PageHeaderBreadcrumbs() {
  const { t } = useTranslation()
  const { pathname } = useLocation()
  const { dynamicLabel } = useBreadcrumbDynamicLabel()
  const ancestors = getBreadcrumbAncestors(pathname, t, dynamicLabel)
  if (!ancestors.length) return null

  return (
    <Breadcrumbs
      aria-label={t('common.breadcrumb')}
      separator={<ChevronRightIcon sx={{ fontSize: 16 }} />}
      sx={{ color: colors.neutral[400], fontSize: '0.8125rem', '& a:hover': { color: 'text.primary' }, '& .MuiBreadcrumbs-separator': { mx: 0.5 } }}
    >
      {ancestors.map(({ label, to }, index) =>
        to ? (
          <Link key={to} component={RouterLink} to={to} color="inherit" underline="hover">
            {label}
          </Link>
        ) : (
          <span key={index}>{label}</span>
        ),
      )}
    </Breadcrumbs>
  )
}

export function PageHeader({
  title,
  description,
  icon,
  iconVariant = 'primary',
  action,
  showBreadcrumbs = true,
  omitBreadcrumbBar = false,
  compact = false,
  className,
}: PageHeaderProps) {
  return (
    <Box component="header" className={className} sx={{ display: 'grid', gap: 1.5, py: 0.5 }}>
      {showBreadcrumbs && !omitBreadcrumbBar ? <PageHeaderBreadcrumbs /> : null}
      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: { xs: 1.5, sm: 2 }, alignItems: 'center' }}>
        {icon ? <IconTile icon={icon} variant={iconVariant} size={compact ? 'md' : 'lg'} /> : null}
        <Box sx={{ flex: '1 1 192px', minWidth: 0, overflowWrap: 'anywhere' }}>
          <Typography component="h1" sx={{
            color: theme => iconVariant && iconVariant in colors.widget
              ? moduleAccentColor(iconVariant, theme)
              : theme.palette.text.primary,
            fontWeight: 600,
            fontSize: compact ? 18 : { xs: 24, sm: 28 },
            letterSpacing: '-0.025em',
            lineHeight: 1.25,
          }}>
            {title}
          </Typography>
          {description && !compact ? (
            <Typography variant="body2" color="textSecondary" sx={{ mt: 0.5 }}>
              {description}
            </Typography>
          ) : null}
        </Box>
        {action}
      </Box>
    </Box>
  )
}

type SectionHeaderProps = {
  title: string
  description?: string
  className?: string
}

export function SectionHeader({
  title,
  description,
  className,
}: SectionHeaderProps) {
  return (
    <Box
      component="header"
      className={className}
      sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}
    >
      <Typography variant="h6" component="h2" sx={{ fontWeight: 600 }}>
        {title}
      </Typography>
      {description ? (
        <Typography
          variant="caption"
          color="textSecondary"
          sx={{
            lineHeight: 1.5,
            whiteSpace: 'normal',
            wordBreak: 'break-word',
          }}
        >
          {description}
        </Typography>
      ) : null}
    </Box>
  )
}
