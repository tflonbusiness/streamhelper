import { useTranslation } from 'react-i18next'
import { useEffect, useMemo, useState } from 'react'
import {
  isPrizeSpinArchived,
  type PrizeSpinArchivedFilter,
  type PrizeSpinRecord,
} from '@/api/prize-spin'
import { PrizeSpinArchiveDialog } from '@/components/prize-spin/prize-spin-page/PrizeSpinArchiveDialog'
import { PrizeSpinCopyDialog } from '@/components/prize-spin/prize-spin-page/PrizeSpinCopyDialog'
import { PrizeSpinCreateDialog } from '@/components/prize-spin/prize-spin-page/PrizeSpinCreateDialog'
import { PrizeSpinHistoryList } from '@/components/prize-spin/prize-spin-page/PrizeSpinHistoryList'
import { PrizeSpinHistoryLiveHero } from '@/components/prize-spin/prize-spin-page/PrizeSpinHistoryLiveHero'
import {
  formatPrizeSpinLiveSessionHint,
  PRIZE_SPIN_HISTORY_PAGE_SIZE,
} from '@/components/prize-spin/prize-spin-page/prize-spin-page-utils'
import { EntitlementNoticesSection } from '@/components/EntitlementNoticesSection'
import { SessionHistoryFilter } from '@/components/session/SessionHistoryFilter'
import { SessionHistoryPanel } from '@/components/session/SessionHistoryPanel'
import {
  hasEntitlementEnvelope,
  isAtSessionCap,
  isOverLimit,
  canGoLiveModuleSession,
  type EntitlementEnvelope,
} from '@/lib/entitlements'
import { useNotification } from '@/context/NotificationContext'
import { useGoLivePrizeSpin, usePrizeSpins } from '@/queries/use-prize-spins'

type PrizeSpinHistorySectionProps = {
  accountId: number
}

const LIVE_PEEK_LIMIT = 50

function findLiveRecord(records: PrizeSpinRecord[]): PrizeSpinRecord | null {
  return (
    records.find(
      (record) => record.status === 'live' && !isPrizeSpinArchived(record),
    ) ?? null
  )
}

export const PrizeSpinHistorySection = ({
  accountId,
}: PrizeSpinHistorySectionProps) => {
  const { t } = useTranslation()
  const { showError, showSuccess } = useNotification()
  const goLiveMutation = useGoLivePrizeSpin(accountId)
  const [createDialogOpen, setCreateDialogOpen] = useState(false)
  const [archiveDialogRecord, setArchiveDialogRecord] =
    useState<PrizeSpinRecord | null>(null)
  const [copyDialogRecord, setCopyDialogRecord] =
    useState<PrizeSpinRecord | null>(null)
  const [archivedFilter, setArchivedFilter] =
    useState<PrizeSpinArchivedFilter>('false')
  const [recordsPage, setRecordsPage] = useState(1)

  const showLiveHero = archivedFilter !== 'true'

  const {
    data: recordsResult,
    isLoading: loadingRecords,
    isFetching: fetchingRecords,
    error: recordsQueryError,
  } = usePrizeSpins(accountId, {
    archived: archivedFilter,
    page: recordsPage,
    limit: PRIZE_SPIN_HISTORY_PAGE_SIZE,
  })

  const {
    data: activePeekResult,
    isLoading: loadingLivePeek,
    isFetching: fetchingLivePeek,
  } = usePrizeSpins(showLiveHero ? accountId : undefined, {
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
    isOverLimit(listEnvelope) || isAtSessionCap(listEnvelope, 'prizeSpin')
  const recordsTotal =
    typeof recordsResult?.total === 'number'
      ? recordsResult.total
      : records.length

  const liveRecord = useMemo(
    () =>
      showLiveHero ? findLiveRecord(activePeekResult?.records ?? []) : null,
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
      ? t('prizeSpin.noArchivedSessions')
      : liveRecord && records.length <= 1 && listRecords.length === 0
        ? t('prizeSpin.historyNoOtherSessions')
        : t('prizeSpin.noSessions')

  useEffect(() => {
    if (!recordsQueryError) {
      return
    }

    showError(t('prizeSpin.couldNotLoadHistory'))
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
  const heroLoading = showLiveHero && (loadingLivePeek || fetchingLivePeek)

  return (
    <>
      <SessionHistoryPanel
        hasLiveSession={showLiveHero && Boolean(liveRecord)}
        createDisabled={createSessionDisabled}
        onCreate={() => setCreateDialogOpen(true)}
      >
        <EntitlementNoticesSection placement="standalone" envelope={listEnvelope} module="prizeSpin" />
        {showLiveHero ? (
          <PrizeSpinHistoryLiveHero
            record={liveRecord}
            loading={heroLoading && !liveRecord}
          />
        ) : null}
        <PrizeSpinHistoryList
          records={listRecords}
          loading={listLoading}
          emptyMessage={listEmptyMessage}
          showArchiveAction={archivedFilter !== 'true'}
          showGoLiveAction={archivedFilter !== 'true'}
          showSectionTitle={showLiveHero}
          copyDisabled={createSessionDisabled}
          goLiveDisabled={!canGoLiveModuleSession(listEnvelope, 'prizeSpin')}
          goLivePendingId={
            goLiveMutation.isPending ? goLiveMutation.variables : undefined
          }
          onArchive={setArchiveDialogRecord}
          onCopy={setCopyDialogRecord}
          onGoLive={(record) => {
            goLiveMutation.mutate(record.id, {
              onSuccess: () =>
                showSuccess(formatPrizeSpinLiveSessionHint(t)),
              onError: (error) =>
                showError(
                  error instanceof Error
                    ? error.message
                    : t('prizeSpin.couldNotGoLive'),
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
            rowsPerPage: PRIZE_SPIN_HISTORY_PAGE_SIZE,
          }}
        />
      </SessionHistoryPanel>
      <PrizeSpinArchiveDialog
        accountId={accountId}
        open={!!archiveDialogRecord}
        record={archiveDialogRecord}
        onClose={() => setArchiveDialogRecord(null)}
      />
      <PrizeSpinCopyDialog
        accountId={accountId}
        open={!!copyDialogRecord}
        record={copyDialogRecord}
        onClose={() => setCopyDialogRecord(null)}
      />
      <PrizeSpinCreateDialog
        accountId={accountId}
        open={createDialogOpen}
        onClose={() => setCreateDialogOpen(false)}
        onCreated={() => setRecordsPage(1)}
      />
    </>
  )
}
