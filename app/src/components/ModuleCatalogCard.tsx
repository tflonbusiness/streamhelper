import type { SvgIconComponent } from '@mui/icons-material'
import Box from '@mui/material/Box'
import Card from '@mui/material/Card'
import CardActionArea from '@mui/material/CardActionArea'
import CardContent from '@mui/material/CardContent'
import Typography from '@mui/material/Typography'
import ArrowForwardIcon from '@mui/icons-material/ArrowForward'
import StarIcon from '@mui/icons-material/Star'
import StarBorderIcon from '@mui/icons-material/StarBorder'
import IconButton from '@mui/material/IconButton'
import { alpha, useTheme, type SxProps, type Theme } from '@mui/material/styles'
import { useTranslation } from 'react-i18next'
import { Link as RouterLink } from 'react-router-dom'
import { IconTile } from '@/components/IconTile'
import { moduleAccentColor } from '@/lib/module-accent-color'
import type { ModuleIconVariant } from '@/lib/modules'
import { moduleDescriptionKey, moduleNameKey } from '@/lib/modules'
import { cardSx, colors } from '@/theme/colors'

type ModuleCatalogCardProps = {
  moduleId: string
  icon: SvgIconComponent
  iconVariant: ModuleIconVariant
  widgetRoute?: string
  available?: boolean
  /** Horizontal layout is the compact shortcut on the dashboard. */
  layout?: 'stacked' | 'horizontal'
  isFavorite?: boolean
  favoriteTogglePending?: boolean
  onFavoriteToggle?: () => void
}

export function ModuleCatalogCard({
  moduleId,
  icon,
  iconVariant,
  widgetRoute,
  available = true,
  layout = 'stacked',
  isFavorite = false,
  favoriteTogglePending = false,
  onFavoriteToggle,
}: ModuleCatalogCardProps) {
  const horizontal = layout === 'horizontal'
  const { t } = useTranslation()
  const theme = useTheme()
  const accent = moduleAccentColor(iconVariant, theme)
  const canOpen = available && Boolean(widgetRoute)
  const showFavorite = canOpen && onFavoriteToggle !== undefined

  const cardShellSx: SxProps<Theme> = {
    ...cardSx,
    width: '100%',
    height: '100%',
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    position: 'relative',
    overflow: 'hidden',
    ...(!canOpen ? { opacity: 0.72 } : {}),
    transition: 'background-color 150ms ease-out, border-color 150ms ease-out',
    ...(canOpen && {
      '@media (hover: hover) and (pointer: fine)': {
        '&:hover': { borderColor: alpha(accent, 0.38), bgcolor: colors.neutral[800] },
      },
      '&:has(:focus-visible)': {
        borderColor: alpha(accent, 0.38),
        bgcolor: colors.neutral[800],
      },
    }),
  }

  const content = (
    <CardContent
      sx={{
        position: 'relative',
        flex: 1,
        width: '100%',
        boxSizing: 'border-box',
        display: 'flex',
        flexDirection: horizontal ? 'row' : { xs: 'row', sm: 'column' },
        alignItems: horizontal ? 'center' : 'stretch',
        gap: horizontal ? 1.5 : 2,
        p: horizontal ? 2 : { xs: 2, sm: 2.5 },
        '&:last-child': { pb: horizontal ? 2 : { xs: 2, sm: 2.5 } },
      }}
    >
      <Box sx={{ flexShrink: 0 }}>
        <IconTile
          icon={icon}
          variant={iconVariant}
          size={horizontal ? 'md' : 'lg'}
        />
      </Box>

      <Box
        sx={{
          minWidth: 0,
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          gap: 1,
          pr: horizontal ? 0 : { xs: 4, sm: 0 },
          justifyContent: horizontal ? 'center' : 'flex-start',
        }}
      >
        <Typography
          component="h3"
          variant="subtitle1"
          sx={{ color: accent, fontWeight: 600, lineHeight: 1.4, m: 0 }}
        >
          {t(moduleNameKey(moduleId))}
        </Typography>

        {!horizontal ? (
          <Typography variant="body2" color="textSecondary" sx={{ lineHeight: 1.55, pr: canOpen ? { xs: 0, sm: 4 } : 0 }}>
            {t(moduleDescriptionKey(moduleId))}
          </Typography>
        ) : null}
        {!canOpen ? <Typography variant="caption">{t('common.comingSoon')}</Typography> : null}
      </Box>
      {canOpen && (
        <ArrowForwardIcon
          aria-hidden
          sx={{
            ...(!horizontal && { position: 'absolute', right: 20, bottom: 20 }),
            fontSize: 20,
            flexShrink: 0,
            color: colors.neutral[400],
            transition: 'color 150ms ease-out',
            '@media (hover: hover) and (pointer: fine)': {
              '.MuiCardActionArea-root:hover &': { color: accent },
            },
          }}
        />
      )}
    </CardContent>
  )

  return (
    <Card elevation={0} sx={cardShellSx}>
      {showFavorite ? (
        <IconButton
          size="small"
          disabled={favoriteTogglePending}
          onClick={(event) => {
            event.preventDefault()
            event.stopPropagation()
            onFavoriteToggle?.()
          }}
          aria-label={
            isFavorite
              ? t('modules.favorite.removeAria', {
                  name: t(moduleNameKey(moduleId)),
                })
              : t('modules.favorite.addAria', {
                  name: t(moduleNameKey(moduleId)),
                })
          }
          aria-pressed={isFavorite}
          sx={{
            position: 'absolute',
            top: 16,
            right: 16,
            width: 36,
            height: 36,
            zIndex: 2,
            color: isFavorite ? theme.palette.warning.main : alpha(theme.palette.text.primary, 0.35),
            '@media (hover: hover) and (pointer: fine)': {
              '&:hover': {
                color: theme.palette.warning.main,
                backgroundColor: alpha(theme.palette.warning.main, 0.12),
              },
            },
          }}
        >
          {isFavorite ? (
            <StarIcon fontSize="small" />
          ) : (
            <StarBorderIcon fontSize="small" />
          )}
        </IconButton>
      ) : null}
      {canOpen ? (
        <CardActionArea
          component={RouterLink}
          to={widgetRoute!}
          sx={{
            flex: 1,
            width: '100%',
            alignItems: 'stretch',
            display: 'flex',
            flexDirection: 'column',
          }}
        >
          {content}
        </CardActionArea>
      ) : (
        <Box sx={{ flex: 1, width: '100%', display: 'flex', flexDirection: 'column' }}>
          {content}
        </Box>
      )}
    </Card>
  )
}
