import { useTranslation } from 'react-i18next'
import { useEffect, useMemo, useState } from 'react'
import { type BonusBuyArchivedFilter, type BonusBuyRecord } from '@/api/bonus-buy'
import {
  hasEntitlementEnvelope,
  isAtSessionCap,
  isOverLimit,
  canGoLiveModuleSession,
  type EntitlementEnvelope,
} from '@/lib/entitlements'
import { EntitlementNoticesSection } from '@/components/EntitlementNoticesSection'
import { BonusBuyCreateDialog } from '@/components/bonus-buy/bonus-buy-page/BonusBuyCreateDialog'
import { BonusBuyHistoryList } from '@/components/bonus-buy/bonus-buy-page/BonusBuyHistoryList'
import { BonusBuyHistoryLiveHero } from '@/components/bonus-buy/bonus-buy-page/BonusBuyHistoryLiveHero'
import {
  BONUS_BUY_HISTORY_PAGE_SIZE,
  findLiveBonusBuyRecord,
  formatBonusBuyLiveSessionHint,
} from '@/components/bonus-buy/bonus-buy-page/bonus-buy-page-utils'
import { BonusBuyArchiveSessionDialog } from '@/components/bonus-buy/session/BonusBuyArchiveSessionDialog'
import { SessionHistoryFilter } from '@/components/session/SessionHistoryFilter'
import { SessionHistoryPanel } from '@/components/session/SessionHistoryPanel'
import { useNotification } from '@/context/NotificationContext'
import { useBonusBuys, useGoLiveBonusBuy } from '@/queries/use-bonus-buy'

type BonusBuyHistorySectionProps = {
  accountId: number
}

const LIVE_PEEK_LIMIT = 50

export const BonusBuyHistorySection = ({
  accountId,
}: BonusBuyHistorySectionProps) => {
  const { t } = useTranslation()
  const { showError, showSuccess } = useNotification()
  const goLiveMutation = useGoLiveBonusBuy(accountId)
  const [createDialogOpen, setCreateDialogOpen] = useState(false)
  const [archiveDialogRecord, setArchiveDialogRecord] =
    useState<BonusBuyRecord | null>(null)
  const [archivedFilter, setArchivedFilter] =
    useState<BonusBuyArchivedFilter>('false')
  const [recordsPage, setRecordsPage] = useState(1)

  const showLiveHero = archivedFilter !== 'true'

  const {
    data: recordsResult,
    isLoading: loadingRecords,
    isFetching: fetchingRecords,
    error: recordsQueryError,
  } = useBonusBuys(accountId, {
    archived: archivedFilter,
    page: recordsPage,
    limit: BONUS_BUY_HISTORY_PAGE_SIZE,
  })

  const {
    data: activePeekResult,
    isLoading: loadingActivePeek,
    isFetching: fetchingActivePeek,
  } = useBonusBuys(showLiveHero ? accountId : undefined, {
    archived: 'false',
    page: 1,
    limit: LIVE_PEEK_LIMIT,
  })

  const records = useMemo(() => recordsResult?.records ?? [], [recordsResult?.records])
  const listEnvelope: EntitlementEnvelope | undefined = hasEntitlementEnvelope(
    recordsResult,
  )
    ? recordsResult
    : undefined
  const createSessionDisabled =
    isOverLimit(listEnvelope) || isAtSessionCap(listEnvelope, 'bonusBuy')
  const recordsTotal =
    typeof recordsResult?.total === 'number'
      ? recordsResult.total
      : records.length

  const liveRecord = useMemo(
    () =>
      showLiveHero ? findLiveBonusBuyRecord(activePeekResult?.records ?? []) : null,
    [activePeekResult?.records, showLiveHero],
  )

  const listRecords = useMemo(() => {
    if (!liveRecord) {
      return records
    }

    return records.filter((record) => record.id !== liveRecord.id)
  }, [liveRecord, records])

  const listEmptyMessage =
    archivedFilter === 'true'
      ? t('bonusBuy.noArchived')
      : liveRecord && records.length <= 1 && listRecords.length === 0
        ? t('bonusBuy.historyNoOtherSessions')
        : t('bonusBuy.noSessions')

  useEffect(() => {
    if (!recordsQueryError) {
      return
    }

    showError(t('bonusBuy.couldNotLoadHistory'))
  }, [recordsQueryError, showError, t])

  useEffect(() => {
    if (
      recordsResult &&
      recordsResult.records.length === 0 &&
      recordsResult.total > 0 &&
      recordsPage > 1
    ) {
      setRecordsPage(recordsPage - 1)
    }
  }, [recordsResult, recordsPage])

  const listLoading = loadingRecords || fetchingRecords
  const heroLoading = showLiveHero && (loadingActivePeek || fetchingActivePeek)

  return (
    <>
      <SessionHistoryPanel
        hasLiveSession={showLiveHero && Boolean(liveRecord)}
        createDisabled={createSessionDisabled}
        onCreate={() => setCreateDialogOpen(true)}
      >
        <EntitlementNoticesSection placement="standalone" envelope={listEnvelope} module="bonusBuy" />
        {showLiveHero ? (
          <BonusBuyHistoryLiveHero
            record={liveRecord}
            loading={heroLoading && !liveRecord}
          />
        ) : null}
        <BonusBuyHistoryList
          records={listRecords}
          loading={listLoading}
          emptyMessage={listEmptyMessage}
          showArchiveAction={archivedFilter !== 'true'}
          showGoLiveAction={archivedFilter !== 'true'}
          showSectionTitle={showLiveHero}
          goLivePendingId={
            goLiveMutation.isPending ? goLiveMutation.variables : undefined
          }
          goLiveDisabled={!canGoLiveModuleSession(listEnvelope, 'bonusBuy')}
          onArchive={setArchiveDialogRecord}
          onGoLive={(record) => {
            goLiveMutation.mutate(record.id, {
              onSuccess: () =>
                showSuccess(formatBonusBuyLiveSessionHint(t)),
              onError: (error) =>
                showError(
                  error instanceof Error
                    ? error.message
                    : t('bonusBuy.couldNotGoLive'),
                ),
            })
          }}
          toolbar={
            <SessionHistoryFilter
              value={archivedFilter}
              onChange={(filter) => {
                setArchivedFilter(filter)
                setRecordsPage(1)
              }}
            />
          }
          pagination={{
            count: recordsTotal,
            page: recordsPage,
            onPageChange: setRecordsPage,
            rowsPerPage: BONUS_BUY_HISTORY_PAGE_SIZE,
          }}
        />
      </SessionHistoryPanel>
      <BonusBuyArchiveSessionDialog
        accountId={accountId}
        bonusBuyId={archiveDialogRecord?.id ?? 0}
        open={!!archiveDialogRecord}
        record={archiveDialogRecord}
        onClose={() => setArchiveDialogRecord(null)}
      />
      <BonusBuyCreateDialog
        accountId={accountId}
        open={createDialogOpen}
        onClose={() => setCreateDialogOpen(false)}
        onCreated={() => setRecordsPage(1)}
      />
    </>
  )
}
