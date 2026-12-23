import Drawer from '@mui/material/Drawer'
import useMediaQuery from '@mui/material/useMediaQuery'
import MenuIcon from '@mui/icons-material/Menu'
import CloseIcon from '@mui/icons-material/Close'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import IconButton from '@mui/material/IconButton'
import ListItemButton from '@mui/material/ListItemButton'
import Tooltip from '@mui/material/Tooltip'
import Typography from '@mui/material/Typography'
import type { SvgIconComponent } from '@mui/icons-material'
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft'
import ChevronRightIcon from '@mui/icons-material/ChevronRight'
import CreditCardIcon from '@mui/icons-material/CreditCard'
import DashboardOutlinedIcon from '@mui/icons-material/DashboardOutlined'
import WidgetsOutlinedIcon from '@mui/icons-material/WidgetsOutlined'
import GroupOutlinedIcon from '@mui/icons-material/GroupOutlined'
import LogoutIcon from '@mui/icons-material/Logout'
import SwapHorizIcon from '@mui/icons-material/SwapHoriz'
import { alpha, styled, ThemeProvider, useTheme } from '@mui/material/styles'
import { useEffect, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { LanguageSwitcher } from '@/components/LanguageSwitcher'
import { TelegramIcon } from '@/components/TelegramIcon'
import { AppLogo } from '@/components/AppLogo'
import { AppBrandName, appBrandNamePlain } from '@/components/AppBrandName'
import { IconTile } from '@/components/IconTile'
import { BreadcrumbProvider } from '@/context/BreadcrumbContext'
import { useAuth } from '@/context/AuthContext'
import {
  DEFAULT_FAVORITE_MODULE_IDS,
  getFavoriteNavModules,
  MODULE_CATALOG,
  moduleNameKey,
  type ModuleIconVariant,
} from '@/lib/modules'
import { useModuleFavorites } from '@/queries/use-module-favorites'
import { accountHasSubscriptionAccess } from '@/lib/account-subscription'
import { MODULES_ROUTE } from '@/lib/routes'
import { getTelegramSupportUrl } from '@/lib/subscription-plan'
import { colors } from '@/theme/colors'
import { moduleAccentColor } from '@/lib/module-accent-color'

type NavItem = {
  to: string
  labelKey: string
  icon: SvgIconComponent
  end: boolean
  requiresAccount: boolean
  requiresOwner?: boolean
  /** Owner can open this route after trial expires (e.g. activation CTA). */
  allowWhenSubscriptionExpired?: boolean
}

const NAV_EXPANDED_STORAGE_KEY = 'caz-shell-nav-visible'

const SIDEBAR_WIDTH_EXPANDED = 224
const SIDEBAR_WIDTH_COLLAPSED = 64

function loadNavExpanded(): boolean {
  try {
    const raw = localStorage.getItem(NAV_EXPANDED_STORAGE_KEY)
    if (raw === null) {
      return true
    }
    return raw === 'true'
  } catch {
    return true
  }
}

const navItems: NavItem[] = [
  {
    to: '/dashboard',
    labelKey: 'nav.home',
    icon: DashboardOutlinedIcon,
    end: true,
    requiresAccount: false,
  },
  {
    to: MODULES_ROUTE,
    labelKey: 'nav.widgets',
    icon: WidgetsOutlinedIcon,
    end: false,
    requiresAccount: true,
  },
  {
    to: '/team',
    labelKey: 'nav.team',
    icon: GroupOutlinedIcon,
    end: true,
    requiresAccount: true,
    requiresOwner: true,
  },
  {
    to: '/subscription',
    labelKey: 'nav.subscription',
    icon: CreditCardIcon,
    end: true,
    requiresAccount: true,
    requiresOwner: true,
    allowWhenSubscriptionExpired: true,
  },
]

const ShellRoot = styled(Box)(({ theme }) => ({
  display: 'flex',
  minHeight: '100svh',
  flexDirection: 'column',
  backgroundColor: theme.palette.background.default,
  [theme.breakpoints.up('md')]: {
    flexDirection: 'row',
  },
}))

const MobileHeader = styled('header')(({ theme }) => ({
  display: 'block',
  borderBottom: '1px solid',
  borderColor: theme.palette.divider,
  backgroundColor: colors.neutral[900],
  [theme.breakpoints.up('md')]: {
    display: 'none',
  },
}))

const MobileHeaderInner = styled(Box)(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: theme.spacing(1),
  padding: theme.spacing(1.5, 2),
}))

const MobileBrandLockup = styled(Box)(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  gap: theme.spacing(1.25),
  minWidth: 0,
  flex: 1,
}))

const MobileLogoutButton = styled(Button)({
  minWidth: 0,
  paddingLeft: 8,
  paddingRight: 8,
})

const StyledLogoutIcon = styled(LogoutIcon)({
  fontSize: 18,
})

const StyledSwapHorizIcon = styled(SwapHorizIcon)({
  fontSize: 18,
})

const SidebarRouterLink = styled(NavLink)({
  textDecoration: 'none',
  color: 'inherit',
  display: 'block',
})

const BrandDashboardLink = styled(NavLink)(({ theme }) => ({
  textDecoration: 'none',
  color: 'inherit',
  display: 'inline-flex',
  flexShrink: 0,
  borderRadius: theme.shape.borderRadius,
  cursor: 'pointer',
  '&:focus-visible': {
    outline: `2px solid ${alpha(colors.brand[500], 0.85)}`,
    outlineOffset: 2,
  },
}))

const SidebarNavButton = styled(ListItemButton, {
  shouldForwardProp: (prop) => prop !== 'collapsed',
})<{ collapsed?: boolean }>(({ theme, collapsed }) => ({
  borderRadius: theme.shape.borderRadius,
  gap: collapsed ? 0 : theme.spacing(1.5),
  padding: theme.spacing(0.5, 1),
  justifyContent: collapsed ? 'center' : 'flex-start',
  minHeight: 36,
  color: theme.palette.text.secondary,
  '&:hover': { color: theme.palette.text.primary },
}))

const NavIconSlot = styled('span')({
  display: 'inline-flex',
  flexShrink: 0,
  width: 28,
  height: 28,
  alignItems: 'center',
  justifyContent: 'center',
  fontSize: 20,
  '& .MuiSvgIcon-root': {
    fontSize: 20,
  },
})

const Sidebar = styled('aside', {
  shouldForwardProp: (prop) => prop !== 'expanded',
})<{ expanded?: boolean }>(({ theme, expanded = true }) => ({
  display: 'none',
  width: expanded ? SIDEBAR_WIDTH_EXPANDED : SIDEBAR_WIDTH_COLLAPSED,
  height: '100svh',
  position: 'sticky',
  top: 0,
  alignSelf: 'flex-start',
  flexShrink: 0,
  flexDirection: 'column',
  borderRight: '1px solid',
  borderColor: theme.palette.divider,
  backgroundColor: colors.neutral[900],
  padding: expanded ? theme.spacing(2) : theme.spacing(2, 1),
  overflow: 'hidden',
  [theme.breakpoints.up('md')]: {
    display: 'flex',
  },
}))

const SidebarHeaderRow = styled(Box, {
  shouldForwardProp: (prop) => prop !== 'expanded',
})<{ expanded?: boolean }>(({ expanded }) => ({
  display: 'flex',
  alignItems: 'center',
  justifyContent: expanded ? 'space-between' : 'center',
  flexDirection: expanded ? 'row' : 'column',
  gap: 8,
}))

const SidebarBrandLockup = styled(Box, {
  shouldForwardProp: (prop) => prop !== 'expanded',
})<{ expanded?: boolean }>(({ theme, expanded }) => ({
  display: 'flex',
  alignItems: 'center',
  gap: theme.spacing(2),
  minWidth: 0,
  flex: expanded ? 1 : undefined,
  justifyContent: expanded ? 'flex-start' : 'center',
}))

const NavToggleButton = styled(IconButton)(({ theme }) => ({
  flexShrink: 0,
  color: theme.palette.text.secondary,
}))

const SidebarNavList = styled(Box, {
  shouldForwardProp: (prop) => prop !== 'expanded',
})<{ expanded?: boolean }>(({ theme, expanded }) => ({
  marginTop: expanded ? theme.spacing(3) : theme.spacing(2),
  marginBottom: theme.spacing(1),
  display: 'flex',
  flex: 1,
  minHeight: 0,
  flexDirection: 'column',
  gap: theme.spacing(0.5),
  overflowY: 'auto',
  overflowX: 'hidden',
}))

const SidebarModulesGroup = styled(Box)(({ theme }) => ({
  display: 'flex',
  flexDirection: 'column',
  gap: theme.spacing(0.25),
  marginBottom: theme.spacing(0.5),
}))

const SidebarSubmoduleList = styled('ul')(({ theme }) => ({
  display: 'flex',
  flexDirection: 'column',
  gap: theme.spacing(0.25),
  margin: 0,
  padding: 0,
  listStyle: 'none',
}))

const SidebarSubmoduleButton = styled(ListItemButton, {
  shouldForwardProp: (prop) => prop !== 'accent',
})<{ accent: string }>(({ theme, accent }) => ({
  borderRadius: theme.shape.borderRadius,
  gap: theme.spacing(1.5),
  padding: theme.spacing(0.5, 1),
  justifyContent: 'flex-start',
  alignItems: 'center',
  minHeight: 36,
  color: theme.palette.text.secondary,
  '&.Mui-selected': {
    color: accent,
    backgroundColor: alpha(accent, 0.13),
  },
  '&.Mui-selected:hover': {
    backgroundColor: alpha(accent, 0.18),
  },
  '&:hover': {
    backgroundColor: alpha(theme.palette.text.primary, 0.04),
  },
}))

const DisabledSidebarNavButton = styled(ListItemButton, {
  shouldForwardProp: (prop) => prop !== 'collapsed',
})<{ collapsed?: boolean }>(({ theme, collapsed }) => ({
  borderRadius: theme.shape.borderRadius,
  gap: collapsed ? 0 : theme.spacing(1.5),
  padding: theme.spacing(0.5, 1),
  justifyContent: collapsed ? 'center' : 'flex-start',
  minHeight: 36,
  opacity: 0.5,
  color: theme.palette.text.secondary,
}))

const SidebarFooter = styled(Box)(({ theme }) => ({
  flexShrink: 0,
  marginTop: 'auto',
  paddingTop: theme.spacing(1.5),
  borderTop: '1px solid',
  borderColor: theme.palette.divider,
  display: 'flex',
  justifyContent: 'center',
}))

const SidebarUserRow = styled(Box, {
  shouldForwardProp: (prop) => prop !== 'expanded',
})<{ expanded?: boolean }>(({ theme, expanded }) => ({
  display: 'flex',
  alignItems: 'center',
  gap: theme.spacing(1.5),
  justifyContent: expanded ? 'flex-start' : 'center',
  padding: expanded ? theme.spacing(0, 0.5, 1) : theme.spacing(0, 0, 1),
  minWidth: 0,
}))

const SidebarUserAvatar = styled(Box)({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  flexShrink: 0,
  width: 32,
  height: 32,
  borderRadius: '50%',
  backgroundColor: alpha(colors.purple[500], 0.2),
  color: colors.purple[400],
  fontSize: '0.75rem',
  fontWeight: 600,
  lineHeight: 1,
})

const SidebarLogoutButton = styled(Button)(({ theme }) => ({
  color: theme.palette.text.secondary,
  '&:hover': { color: theme.palette.error.main, backgroundColor: alpha(theme.palette.error.main, 0.08) },
  justifyContent: 'flex-start',
  textTransform: 'none',
  whiteSpace: 'nowrap',
  paddingLeft: theme.spacing(1),
  paddingRight: theme.spacing(1),
}))

const MainColumn = styled(Box)(({ theme }) => ({
  minWidth: 0,
  display: 'flex',
  minHeight: 0,
  flex: 1,
  flexDirection: 'column',
  backgroundColor: theme.palette.background.default,
}))

const DEFAULT_MAIN_MAX_WIDTH = 1024
const WIDE_MAIN_MAX_WIDTH = 1800

const MainContent = styled('main', {
  shouldForwardProp: (prop) => prop !== 'wide',
})<{ wide?: boolean }>(({ theme, wide }) => ({
  flex: 1,
  overflow: 'auto',
  padding: theme.spacing(2),
  [theme.breakpoints.up('md')]: {
    padding: wide ? theme.spacing(2, 3) : theme.spacing(3),
  },
  backgroundColor: theme.palette.background.default,
}))

const MainInner = styled(Box, {
  shouldForwardProp: (prop) => prop !== 'wide',
})<{ wide?: boolean }>(({ wide }) => ({
  marginLeft: 'auto',
  marginRight: 'auto',
  width: '100%',
  maxWidth: wide ? WIDE_MAIN_MAX_WIDTH : DEFAULT_MAIN_MAX_WIDTH,
}))

function SidebarNavLink({
  to,
  label,
  icon: Icon,
  end,
  collapsed,
}: {
  to: string
  label: string
  icon: SvgIconComponent
  end: boolean
  collapsed: boolean
}) {
  const link = (
    <SidebarRouterLink to={to} end={end} aria-label={label}>
      {({ isActive }) => (
        <SidebarNavButton tabIndex={-1} role="presentation" selected={isActive} collapsed={collapsed}>
          <NavIconSlot>
            <Icon aria-hidden />
          </NavIconSlot>
          {!collapsed ? <Typography variant="body2">{label}</Typography> : null}
        </SidebarNavButton>
      )}
    </SidebarRouterLink>
  )

  if (collapsed) {
    return <Tooltip title={label} placement="right">{link}</Tooltip>
  }

  return link
}

function SidebarSubmoduleLink({
  to,
  label,
  icon,
  iconVariant,
}: {
  to: string
  label: string
  icon: SvgIconComponent
  iconVariant: ModuleIconVariant
}) {
  const accent = moduleAccentColor(iconVariant, useTheme())
  return (
    <Box component="li" sx={{ display: 'block' }}>
      <SidebarRouterLink to={to} end={false}>
        {({ isActive }) => (
          <SidebarSubmoduleButton accent={accent} tabIndex={-1} role="presentation" selected={isActive} dense>
            <IconTile icon={icon} variant={iconVariant} size="sm" />
            <Typography
              variant="body2"
              component="span"
              sx={{
                fontSize: '0.8125rem',
                fontWeight: isActive ? 600 : 500,
                lineHeight: 1.3,
                color: 'inherit',
              }}
              noWrap
            >
              {label}
            </Typography>
          </SidebarSubmoduleButton>
        )}
      </SidebarRouterLink>
    </Box>
  )
}

function SidebarModulesNav({
  collapsed,
  disabled,
  icon: Icon,
  label,
}: {
  collapsed: boolean
  disabled: boolean
  icon: SvgIconComponent
  label: string
}) {
  const { t } = useTranslation()
  const { data: favorites, isPending } = useModuleFavorites()
  const favoriteIds =
    favorites?.moduleIds ??
    (isPending ? [...DEFAULT_FAVORITE_MODULE_IDS] : [])
  const submodules = getFavoriteNavModules(favoriteIds)
  const { pathname } = useLocation()
  const shortcutActive = submodules.some(({ widgetRoute }) =>
    widgetRoute && (pathname === widgetRoute || pathname.startsWith(`${widgetRoute}/`)),
  )

  if (disabled) {
    const disabledButton = (
      <DisabledSidebarNavButton disabled collapsed={collapsed}>
        <NavIconSlot>
          <Icon aria-hidden />
        </NavIconSlot>
        {!collapsed ? <Typography variant="body2">{label}</Typography> : null}
      </DisabledSidebarNavButton>
    )

    if (collapsed) {
      return (
        <Tooltip title={label} placement="right">
          <span>{disabledButton}</span>
        </Tooltip>
      )
    }

    return disabledButton
  }

  if (collapsed) {
    return (
      <SidebarNavLink
        to={MODULES_ROUTE}
        label={label}
        icon={Icon}
        end={false}
        collapsed={collapsed}
      />
    )
  }

  return (
    <SidebarModulesGroup>
      <SidebarNavLink
        to={MODULES_ROUTE}
        label={label}
        icon={Icon}
        end={shortcutActive}
        collapsed={false}
      />
      {submodules.length > 0 ? (
        <SidebarSubmoduleList aria-label={t('common.widgetShortcuts')}>
          {submodules.map((module) => (
            <SidebarSubmoduleLink
              key={module.id}
              to={module.widgetRoute!}
              label={t(moduleNameKey(module.id))}
              icon={module.icon}
              iconVariant={module.iconVariant}
            />
          ))}
        </SidebarSubmoduleList>
      ) : null}
    </SidebarModulesGroup>
  )
}

function SidebarSupportNavLink({
  href,
  label,
  collapsed,
}: {
  href: string
  label: string
  collapsed: boolean
}) {
  const button = (
    <Box
      component="a"
      href={href}
      sx={{ display: 'block', color: 'inherit', textDecoration: 'none' }}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={label}
    >
      <SidebarNavButton collapsed={collapsed} tabIndex={-1} role="presentation">
        <NavIconSlot>
          <TelegramIcon aria-hidden />
        </NavIconSlot>
        {!collapsed ? <Typography variant="body2">{label}</Typography> : null}
      </SidebarNavButton>
    </Box>
  )

  if (collapsed) {
    return (
      <Tooltip title={label} placement="right">
        {button}
      </Tooltip>
    )
  }

  return button
}

export function AppShell() {
  const { t } = useTranslation()
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  function navLabel(item: NavItem) {
    return t(item.labelKey)
  }
  const theme = useTheme()
  const module = MODULE_CATALOG.find(({ widgetRoute }) =>
    widgetRoute && (location.pathname === widgetRoute || location.pathname.startsWith(`${widgetRoute}/`)),
  )
  const wideMainContent = Boolean(module) || location.pathname === '/dashboard' || location.pathname === MODULES_ROUTE
  const contentTheme = useMemo(() => {
    if (!module) return theme
    const main = moduleAccentColor(module.iconVariant, theme)
    return {
      ...theme,
      palette: {
        ...theme.palette,
        primary: theme.palette.augmentColor({
          color: { main, contrastText: colors.neutral[950] },
        }),
        action: { ...theme.palette.action, selected: alpha(main, 0.12) },
      },
    }
  }, [module, theme])
  const mobile = useMediaQuery(theme.breakpoints.down('md'))
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [desktopExpanded, setDesktopExpanded] = useState(loadNavExpanded)
  const isNavExpanded = mobile || desktopExpanded

  useEffect(() => {
    localStorage.setItem(NAV_EXPANDED_STORAGE_KEY, String(desktopExpanded))
  }, [desktopExpanded])

  async function handleLogout() {
    await logout()
    navigate('/login', { replace: true })
  }

  const hasAccount = Boolean(user?.accountId)
  const hasSubscriptionAccess = accountHasSubscriptionAccess(user)
  const visibleNavItems = navItems.filter((item) => {
    if (item.requiresOwner && user?.role !== 'owner') {
      return false
    }
    if (
      item.requiresAccount &&
      hasAccount &&
      !hasSubscriptionAccess &&
      !item.allowWhenSubscriptionExpired
    ) {
      return false
    }
    return true
  })
  const isNavCollapsed = !isNavExpanded
  const supportNavLabel = t('nav.support')
  const telegramSupportUrl = getTelegramSupportUrl()

  const sidebar = (
    <Sidebar
      expanded={isNavExpanded}
      sx={mobile ? { display: 'flex', width: 'min(288px, 90vw)', height: '100dvh' } : undefined}
      onClick={(event) => {
        if (mobile && event.target instanceof Element && event.target.closest('a')) {
          setDrawerOpen(false)
        }
      }}
    >
      <SidebarHeaderRow expanded={isNavExpanded}>
        <SidebarBrandLockup expanded={isNavExpanded}>
          <BrandDashboardLink to="/dashboard" end aria-label={t('nav.home')}>
            <AppLogo
              alt={appBrandNamePlain(t)}
              size={isNavExpanded ? 'sidebar' : 'sidebarCompact'}
            />
          </BrandDashboardLink>
          {isNavExpanded ? <AppBrandName size="sidebar" /> : null}
        </SidebarBrandLockup>
        {mobile ? (
          <IconButton aria-label={t('common.close')} onClick={() => setDrawerOpen(false)}>
            <CloseIcon />
          </IconButton>
        ) : (
          <Tooltip
            title={
              isNavExpanded
                ? t('common.collapseNavigation')
                : t('common.expandNavigation')
            }
          >
            <NavToggleButton
              size="small"
              aria-label={
                isNavExpanded
                  ? t('common.collapseNavigation')
                  : t('common.expandNavigation')
              }
              onClick={() => setDesktopExpanded((expanded) => !expanded)}
            >
              {isNavExpanded ? (
                <ChevronLeftIcon fontSize="small" />
              ) : (
                <ChevronRightIcon fontSize="small" />
              )}
            </NavToggleButton>
          </Tooltip>
        )}
      </SidebarHeaderRow>
      <SidebarNavList expanded={isNavExpanded}>
        {visibleNavItems.map((item) => {
          const disabled = item.requiresAccount && !hasAccount

          if (disabled) {
            const disabledButton = (
              <DisabledSidebarNavButton key={item.to} disabled collapsed={isNavCollapsed}>
                <NavIconSlot>
                  <item.icon aria-hidden />
                </NavIconSlot>
                {!isNavCollapsed ? (
                  <Typography variant="body2">{navLabel(item)}</Typography>
                ) : null}
              </DisabledSidebarNavButton>
            )

            if (isNavCollapsed) {
              return (
                <Tooltip key={item.to} title={navLabel(item)} placement="right">
                  <span>{disabledButton}</span>
                </Tooltip>
              )
            }

            return disabledButton
          }

          if (item.to === MODULES_ROUTE) {
            return (
              <SidebarModulesNav
                key={item.to}
                collapsed={isNavCollapsed}
                disabled={false}
                icon={item.icon}
                label={navLabel(item)}
              />
            )
          }

          return (
            <SidebarNavLink
              key={item.to}
              to={item.to}
              label={navLabel(item)}
              icon={item.icon}
              end={item.end}
              collapsed={isNavCollapsed}
            />
          )
        })}
        <Box sx={{ mt: 'auto', pt: 0.5 }}>
          <SidebarSupportNavLink
            href={telegramSupportUrl}
            label={supportNavLabel}
            collapsed={isNavCollapsed}
          />
        </Box>
      </SidebarNavList>
      <SidebarFooter>
        <Box
          sx={{
            width: '100%',
            display: 'flex',
            flexDirection: 'column',
            gap: 1,
            px: isNavExpanded ? 0 : 0,
            alignItems: isNavExpanded ? 'stretch' : 'center',
          }}
        >
          {user?.name ? (
            isNavExpanded ? (
              <Tooltip title={user.name} placement="right" enterDelay={400}>
                <SidebarUserRow expanded>
                  <SidebarUserAvatar aria-hidden>
                    {user.name.trim().charAt(0).toUpperCase()}
                  </SidebarUserAvatar>
                  <Typography
                    variant="body2"
                    noWrap
                    sx={{ flex: 1, minWidth: 0, fontWeight: 600 }}
                  >
                    {user.name}
                  </Typography>
                </SidebarUserRow>
              </Tooltip>
            ) : (
              <Tooltip title={user.name} placement="right">
                <SidebarUserRow expanded={false}>
                  <SidebarUserAvatar aria-hidden>
                    {user.name.trim().charAt(0).toUpperCase()}
                  </SidebarUserAvatar>
                </SidebarUserRow>
              </Tooltip>
            )
          ) : null}
          {isNavExpanded ? (
            <LanguageSwitcher />
          ) : (
            <LanguageSwitcher iconOnly />
          )}
          <Box
            sx={{
              display: 'flex',
              flexDirection: 'column',
              gap: 0.25,
              alignItems: isNavExpanded ? 'stretch' : 'center',
            }}
          >
            {user?.platformAdmin && isNavExpanded ? (
              <SidebarLogoutButton
                type="button"
                variant="text"
                fullWidth
                onClick={() => { setDrawerOpen(false); navigate('/continue') }}
                startIcon={<StyledSwapHorizIcon aria-hidden />}
              >
                {t('continueWorkspace.switchMode')}
              </SidebarLogoutButton>
            ) : null}
            {user?.platformAdmin && !isNavExpanded ? (
              <Tooltip
                title={t('continueWorkspace.switchMode')}
                placement="right"
              >
                <NavToggleButton
                  size="small"
                  aria-label={t('continueWorkspace.switchMode')}
                  onClick={() => navigate('/continue')}
                >
                  <StyledSwapHorizIcon aria-hidden />
                </NavToggleButton>
              </Tooltip>
            ) : null}
            {isNavExpanded ? (
              <SidebarLogoutButton
                type="button"
                variant="text"
                fullWidth
                onClick={() => void handleLogout()}
                startIcon={<StyledLogoutIcon aria-hidden />}
              >
                {t('common.signOut')}
              </SidebarLogoutButton>
            ) : (
              <Tooltip title={t('common.signOut')} placement="right">
                <NavToggleButton
                  size="small"
                  aria-label={t('common.signOut')}
                  onClick={() => void handleLogout()}
                >
                  <StyledLogoutIcon aria-hidden />
                </NavToggleButton>
              </Tooltip>
            )}
          </Box>
        </Box>
      </SidebarFooter>
    </Sidebar>
  )

  return (
    <ShellRoot>
      <MobileHeader>
        <MobileHeaderInner>
          <IconButton
            aria-label={t('common.expandNavigation')}
            aria-expanded={drawerOpen}
            onClick={() => setDrawerOpen(true)}
          >
            <MenuIcon />
          </IconButton>
          <MobileBrandLockup>
            <BrandDashboardLink to="/dashboard" end aria-label={t('nav.home')}>
              <AppLogo alt={appBrandNamePlain(t)} size={isNavExpanded ? 'sidebar' : 'sidebarCompact'} />
            </BrandDashboardLink>
            <AppBrandName size="sidebar" />
          </MobileBrandLockup>
          <MobileLogoutButton
            aria-label={t('common.signOut')}
            type="button"
            variant="text"
            size="small"
            onClick={() => void handleLogout()}
          >
            <StyledLogoutIcon aria-hidden />
          </MobileLogoutButton>
        </MobileHeaderInner>
      </MobileHeader>

      {mobile ? (
        <Drawer open={drawerOpen} onClose={() => setDrawerOpen(false)}>
          {sidebar}
        </Drawer>
      ) : sidebar}

      <MainColumn>
        <MainContent wide={wideMainContent}>
          <BreadcrumbProvider>
            <MainInner wide={wideMainContent}>
              <ThemeProvider theme={contentTheme}>
                <Outlet />
              </ThemeProvider>
            </MainInner>
          </BreadcrumbProvider>
        </MainContent>
      </MainColumn>
    </ShellRoot>
  )
}
