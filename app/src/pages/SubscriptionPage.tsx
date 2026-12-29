import { BillingGlyph as CreditCardIcon } from '@/components/Icons'
import { Stack } from '@mui/material'
import { useTranslation } from 'react-i18next'
import { PageHeader } from '@/components/PageHeader'
import { SubscriptionPlansOverview } from '@/components/subscription/SubscriptionPlansOverview'
import { SubscriptionTrialReminder } from '@/components/SubscriptionTrialReminder'
import { TelegramActivationNotice } from '@/components/TelegramActivationNotice'
import { useAuth } from '@/context/AuthContext'
import { accountHasSubscriptionAccess } from '@/lib/account-subscription'
import { MODULE_PAGE_SECTION_SPACING } from '@/lib/module-page-layout'

export function SubscriptionPage() {
  const { t } = useTranslation()
  const { user } = useAuth()
  const hasAccess = accountHasSubscriptionAccess(user)

  return (
    <Stack spacing={MODULE_PAGE_SECTION_SPACING}>
      <PageHeader
        title={t('subscription.title')}
        description={
          hasAccess
            ? t('subscription.description')
            : t('subscription.descriptionExpired')
        }
        icon={CreditCardIcon}
        iconVariant="warning"
      />

      <Stack spacing={3}>
        <TelegramActivationNotice />

        {hasAccess ? <SubscriptionTrialReminder user={user} /> : null}

        <SubscriptionPlansOverview user={user} />
      </Stack>
    </Stack>
  )
}
