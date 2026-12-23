import type { colors } from '@/theme/colors'
import type { SvgIconComponent } from '@mui/icons-material'
import {
  BonusBuyIcon,
  ChatRollIcon,
  FirstReactionIcon,
  GrowingJackpotIcon,
  MediaInteractiveIcon,
  PrizeWheelIcon,
  RedVsBlackIcon,
  TowerIcon,
  SafeCrackIcon,
  LimitIcon,
  MarathonIcon,
} from '@/components/modules/WidgetIcons'
import {
  BONUS_BUY_ROUTE,
  CHAT_ROLL_ROUTE,
  FIRST_REACTION_ROUTE,
  GROWING_JACKPOT_ROUTE,
  MEDIA_INTERACTIVE_ROUTE,
  PRIZE_SPIN_ROUTE,
} from '@/lib/routes'

/** Modules with account module sessions (history + /:id workspace). */
export type ModuleSessionPageId =
  | 'bonus-buy'
  | 'prize-spin'
  | 'chat-roll'
  | 'first-reaction'
  | 'growing-jackpot'

/** All modules that have a dedicated operator page in the app. */
export type ModulePageId =
  | ModuleSessionPageId
  | 'media-interactive'
  | 'first-reaction'
  | 'growing-jackpot'

export type ModuleCatalogStatus = 'available' | 'coming_soon'

export type ModuleIconVariant =
  | keyof typeof colors.widget
  | 'primary'
  | 'success'
  | 'warning'
  | 'danger'
  | 'info'
  | 'purple'
  | 'muted'

export type ModuleDefinition = {
  id: string
  status: ModuleCatalogStatus
  icon: SvgIconComponent
  iconVariant: ModuleIconVariant
  widgetRoute?: string
  hasToggle?: boolean
}

export const DEFAULT_FAVORITE_MODULE_IDS = [
  'bonus-buy',
  'prize-spin',
  'chat-roll',
] as const

/** Catalog entries eligible for nav shortcuts (available + route). */
export function getNavEligibleModules(): ModuleDefinition[] {
  return MODULE_CATALOG.filter(
    (module) => module.status === 'available' && module.widgetRoute,
  )
}

/** Resolve favorite module ids to catalog definitions, preserving order. */
export function getFavoriteNavModules(moduleIds: string[]): ModuleDefinition[] {
  const eligible = new Map(
    getNavEligibleModules().map((module) => [module.id, module]),
  )
  const seen = new Set<string>()
  const result: ModuleDefinition[] = []
  for (const id of moduleIds) {
    if (seen.has(id)) {
      continue
    }
    const module = eligible.get(id)
    if (!module) {
      continue
    }
    seen.add(id)
    result.push(module)
  }
  return result
}

/** @deprecated Use getNavEligibleModules or getFavoriteNavModules */
export function getAvailableNavModules(): ModuleDefinition[] {
  return getNavEligibleModules()
}

export const MODULE_CATALOG: ModuleDefinition[] = [
  {
    id: 'bonus-buy',
    status: 'available',
    icon: BonusBuyIcon,
    iconVariant: 'apricot',
    widgetRoute: BONUS_BUY_ROUTE,
    hasToggle: false,
  },
  {
    id: 'prize-spin',
    status: 'available',
    icon: PrizeWheelIcon,
    iconVariant: 'lilac',
    widgetRoute: PRIZE_SPIN_ROUTE,
    hasToggle: false,
  },
  {
    id: 'chat-roll',
    status: 'available',
    icon: ChatRollIcon,
    iconVariant: 'sky',
    widgetRoute: CHAT_ROLL_ROUTE,
    hasToggle: false,
  },
  {
    id: 'media-interactive',
    status: 'available',
    icon: MediaInteractiveIcon,
    iconVariant: 'rose',
    widgetRoute: MEDIA_INTERACTIVE_ROUTE,
    hasToggle: false,
  },
  {
    id: 'first-reaction',
    status: 'available',
    icon: FirstReactionIcon,
    iconVariant: 'lemon',
    widgetRoute: FIRST_REACTION_ROUTE,
    hasToggle: false,
  },
  {
    id: 'growing-jackpot',
    status: 'available',
    icon: GrowingJackpotIcon,
    iconVariant: 'turquoise',
    widgetRoute: GROWING_JACKPOT_ROUTE,
    hasToggle: false,
  },
]

/** Planned widgets on `/modules` — coming soon, no catalog routes. */
export const COMING_SOON_WIDGET_CATALOG: ModuleDefinition[] = [
  {
    id: 'red-vs-black',
    status: 'coming_soon',
    icon: RedVsBlackIcon,
    iconVariant: 'danger',
  },
  {
    id: 'tower',
    status: 'coming_soon',
    icon: TowerIcon,
    iconVariant: 'info',
  },
  {
    id: 'safe-crack',
    status: 'coming_soon',
    icon: SafeCrackIcon,
    iconVariant: 'purple',
  },
  {
    id: 'limit-50',
    status: 'coming_soon',
    icon: LimitIcon,
    iconVariant: 'primary',
  },
  {
    id: 'marathon',
    status: 'coming_soon',
    icon: MarathonIcon,
    iconVariant: 'muted',
  },
]

export function getModuleDefinition(moduleId: string): ModuleDefinition | undefined {
  return (
    MODULE_CATALOG.find((module) => module.id === moduleId) ??
    COMING_SOON_WIDGET_CATALOG.find((module) => module.id === moduleId)
  )
}

export function moduleNameKey(moduleId: string): string {
  return `modules.catalog.${moduleId}.name`
}

export function moduleDescriptionKey(moduleId: string): string {
  return `modules.catalog.${moduleId}.description`
}

