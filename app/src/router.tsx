import { LoadingScreen } from './components/LoadingScreen'
import { createBrowserRouter, Navigate } from 'react-router-dom'
import {
  AccountActiveRoute,
  GuestRoute,
  OwnerRoute,
  ProtectedRoute,
  SubscriptionAccessRoute,
} from './components/ProtectedRoute'
import { ServicePortalRoute } from './components/ServicePortalRoute'

export const appRouter = createBrowserRouter([
  {
    element: <GuestRoute />,
    hydrateFallbackElement: <LoadingScreen />,
    children: [
      {
        path: '/login',
        lazy: async () => ({ Component: (await import('./pages/LoginPage')).LoginPage }),
      },
    ],
  },
  {
    path: '/service/login',
    element: <Navigate to="/login" replace />,
  },
  {
    path: '/modules/bonus-buy/widget/:ucid',
    hydrateFallbackElement: <div />,
    lazy: async () => ({
      Component: (await import('./pages/BonusBuyStreamWidgetPage')).BonusBuyStreamWidgetPage,
    }),
  },
  {
    path: '/modules/prize-spin/widget/:ucid',
    hydrateFallbackElement: <div />,
    lazy: async () => ({
      Component: (await import('./pages/PrizeSpinStreamWidgetPage')).PrizeSpinStreamWidgetPage,
    }),
  },
  {
    path: '/modules/chat-roll/widget/:ucid',
    hydrateFallbackElement: <div />,
    lazy: async () => ({
      Component: (await import('./pages/ChatRollStreamWidgetPage')).ChatRollStreamWidgetPage,
    }),
  },
  {
    path: '/modules/media-interactive/widget/:ucid',
    hydrateFallbackElement: <div />,
    lazy: async () => ({
      Component: (await import('./pages/MediaInteractiveStreamWidgetPage'))
        .MediaInteractiveStreamWidgetPage,
    }),
  },
  {
    path: '/modules/first-reaction/widget/:ucid',
    hydrateFallbackElement: <div />,
    lazy: async () => ({
      Component: (await import('./pages/FirstReactionStreamWidgetPage'))
        .FirstReactionStreamWidgetPage,
    }),
  },
  {
    path: '/modules/growing-jackpot/widget/:ucid',
    hydrateFallbackElement: <div />,
    lazy: async () => ({
      Component: (await import('./pages/GrowingJackpotStreamWidgetPage'))
        .GrowingJackpotStreamWidgetPage,
    }),
  },
  {
    path: '/internal/subscriptions',
    element: <Navigate to="/service/subscriptions" replace />,
  },
  {
    element: <ProtectedRoute />,
    hydrateFallbackElement: <LoadingScreen />,
    children: [
      {
        path: '/continue',
        lazy: async () => ({
          Component: (await import('./pages/ContinueWorkspacePage')).ContinueWorkspacePage,
        }),
      },
      {
        element: <ServicePortalRoute />,
        children: [
          {
            lazy: async () => ({
              Component: (await import('./components/ServiceShell')).ServiceShell,
            }),
            children: [
              {
                path: '/service',
                element: <Navigate to="/service/subscriptions" replace />,
              },
              {
                path: '/service/subscriptions',
                lazy: async () => ({
                  Component: (await import('./pages/SubscriptionAdminPage')).SubscriptionAdminPage,
                }),
              },
            ],
          },
        ],
      },
      {
        lazy: async () => ({ Component: (await import('./components/AppShell')).AppShell }),
        children: [
          {
            path: '/dashboard',
            lazy: async () => ({
              Component: (await import('./pages/DashboardHomePage')).DashboardHomePage,
            }),
          },
          {
            element: <AccountActiveRoute />,
            children: [
              {
                element: <SubscriptionAccessRoute />,
                children: [
                  {
                    path: '/modules',
                    lazy: async () => ({
                      Component: (await import('./pages/ModulesPage')).ModulesPage,
                    }),
                  },
                  {
                    path: '/modules/bonus-buy',
                    lazy: async () => ({
                      Component: (await import('./pages/BonusBuyPage')).BonusBuyPage,
                    }),
                  },
                  {
                    path: '/modules/bonus-buy/:id',
                    lazy: async () => ({
                      Component: (await import('./pages/BonusBuySessionPage')).BonusBuySessionPage,
                    }),
                  },
                  {
                    path: '/modules/prize-spin',
                    lazy: async () => ({
                      Component: (await import('./pages/PrizeSpinPage')).PrizeSpinPage,
                    }),
                  },
                  {
                    path: '/modules/prize-spin/:id',
                    lazy: async () => ({
                      Component: (await import('./pages/PrizeSpinSessionPage'))
                        .PrizeSpinSessionPage,
                    }),
                  },
                  {
                    path: '/modules/chat-roll',
                    lazy: async () => ({
                      Component: (await import('./pages/ChatRollPage')).ChatRollPage,
                    }),
                  },
                  {
                    path: '/modules/chat-roll/:id',
                    lazy: async () => ({
                      Component: (await import('./pages/ChatRollSessionPage')).ChatRollSessionPage,
                    }),
                  },
                  {
                    path: '/modules/media-interactive',
                    lazy: async () => ({
                      Component: (await import('./pages/MediaInteractivePage'))
                        .MediaInteractivePage,
                    }),
                  },
                  {
                    path: '/modules/first-reaction',
                    lazy: async () => ({
                      Component: (await import('./pages/FirstReactionPage')).FirstReactionPage,
                    }),
                  },
                  {
                    path: '/modules/first-reaction/:id',
                    lazy: async () => ({
                      Component: (await import('./pages/FirstReactionSessionPage'))
                        .FirstReactionSessionPage,
                    }),
                  },
                  {
                    path: '/modules/growing-jackpot',
                    lazy: async () => ({
                      Component: (await import('./pages/GrowingJackpotPage')).GrowingJackpotPage,
                    }),
                  },
                  {
                    path: '/modules/growing-jackpot/:id',
                    lazy: async () => ({
                      Component: (await import('./pages/GrowingJackpotSessionPage'))
                        .GrowingJackpotSessionPage,
                    }),
                  },
                  {
                    element: <OwnerRoute />,
                    children: [
                      {
                        path: '/team',
                        lazy: async () => ({
                          Component: (await import('./pages/TeamPage')).TeamPage,
                        }),
                      },
                    ],
                  },
                ],
              },
              {
                element: <OwnerRoute />,
                children: [
                  {
                    path: '/subscription',
                    lazy: async () => ({
                      Component: (await import('./pages/SubscriptionPage')).SubscriptionPage,
                    }),
                  },
                ],
              },
            ],
          },
        ],
      },
    ],
  },
  { path: '*', element: <Navigate to="/login" replace /> },
])
