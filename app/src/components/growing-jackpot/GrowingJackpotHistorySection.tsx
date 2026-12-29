import { useEffect, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import type {
  GrowingJackpotArchivedFilter,
  GrowingJackpotRecord,
} from '@/api/growing-jackpot'
import { GrowingJackpotArchiveDialog } from '@/components/growing-jackpot/session/GrowingJackpotArchiveDialog'
import { GrowingJackpotCreateDialog } from '@/components/growing-jackpot/growing-jackpot-page/GrowingJackpotCreateDialog'
import { GrowingJackpotHistoryList } from '@/components/growing-jackpot/growing-jackpot-page/GrowingJackpotHistoryList'
import { GrowingJackpotHistoryLiveHero } from '@/components/growing-jackpot/growing-jackpot-page/GrowingJackpotHistoryLiveHero'
import {
  formatGrowingJackpotLiveSessionHint,
  GROWING_JACKPOT_HISTORY_PAGE_SIZE,
} from '@/components/growing-jackpot/growing-jackpot-page/growing-jackpot-page-utils'
import { EntitlementNoticesSection } from '@/components/EntitlementNoticesSection'
import { SessionHistoryFilter } from '@/components/session/SessionHistoryFilter'
import { SessionHistoryPanel } from '@/components/session/SessionHistoryPanel'
import {
  canMutateWithEntitlements,
  hasEntitlementEnvelope,
  isOverLimit,
  type EntitlementEnvelope,
} from '@/lib/entitlements'
import { useNotification } from '@/context/NotificationContext'
import {
  useGrowingJackpots,
  useGoLiveGrowingJackpot,
} from '@/queries/use-growing-jackpots'

type GrowingJackpotHistorySectionProps = {
  accountId: number
}

const LIVE_PEEK_LIMIT = 50

function findLiveRecord(
  records: GrowingJackpotRecord[],
): GrowingJackpotRecord | null {
  return records.find((r) => r.status === 'live') ?? null
}

export function GrowingJackpotHistorySection({
  accountId,
}: GrowingJackpotHistorySectionProps) {
  const { t } = useTranslation()
  const { showError, showSuccess } = useNotification()
  const goLiveMutation = useGoLiveGrowingJackpot(accountId)
  const [createDialogOpen, setCreateDialogOpen] = useState(false)
  const [archiveRecord, setArchiveRecord] =
    useState<GrowingJackpotRecord | null>(null)
  const [archivedFilter, setArchivedFilter] =
    useState<GrowingJackpotArchivedFilter>('false')
  const [recordsPage, setRecordsPage] = useState(1)

  const showLiveHero = archivedFilter !== 'true'

  const {
    data: recordsResult,
    isLoading: loadingRecords,
    isFetching: fetchingRecords,
    error: recordsQueryError,
  } = useGrowingJackpots(accountId, {
    archived: archivedFilter,
    page: recordsPage,
    limit: GROWING_JACKPOT_HISTORY_PAGE_SIZE,
  })

  const {
    data: activePeekResult,
    isLoading: loadingLivePeek,
    isFetching: fetchingLivePeek,
  } = useGrowingJackpots(showLiveHero ? accountId : undefined, {
    archived: 'false',
    page: 1,
    limit: LIVE_PEEK_LIMIT,
  })

  const sessions = useMemo(() => recordsResult?.sessions ?? [], [recordsResult?.sessions])
  const listEnvelope: EntitlementEnvelope | undefined = hasEntitlementEnvelope(
    recordsResult,
  )
    ? recordsResult
    : undefined
  const createSessionDisabled =
    isOverLimit(listEnvelope) || !canMutateWithEntitlements(listEnvelope)

  const liveRecord = useMemo(
    () =>
      showLiveHero ? findLiveRecord(activePeekResult?.sessions ?? []) : null,
    [activePeekResult?.sessions, showLiveHero],
  )

  const listRecords = useMemo(() => {
    if (!liveRecord) return sessions
    return sessions.filter((s) => s.id !== liveRecord.id)
  }, [liveRecord, sessions])

  const listEmptyMessage =
    archivedFilter === 'true'
      ? t('growingJackpot.noArchivedSessions')
      : liveRecord && sessions.length <= 1 && listRecords.length === 0
        ? t('growingJackpot.historyNoOtherSessions')
        : t('growingJackpot.noSessions')

  useEffect(() => {
    if (recordsQueryError) {
      showError(t('growingJackpot.couldNotLoadHistory'))
    }
  }, [recordsQueryError, showError, t])

  const listLoading = loadingRecords || fetchingRecords
  const heroLoading = showLiveHero && (loadingLivePeek || fetchingLivePeek)

  return (
    <>
      <SessionHistoryPanel
        hasLiveSession={showLiveHero && Boolean(liveRecord)}
        createDisabled={createSessionDisabled}
        onCreate={() => setCreateDialogOpen(true)}
      >
        <EntitlementNoticesSection placement="standalone" envelope={listEnvelope} />
        {showLiveHero ? (
          <GrowingJackpotHistoryLiveHero
            record={liveRecord}
            loading={heroLoading && !liveRecord}
          />
        ) : null}
        <GrowingJackpotHistoryList
          records={listRecords}
          loading={listLoading}
          emptyMessage={listEmptyMessage}
          showArchiveAction={archivedFilter !== 'true'}
          showGoLiveAction={archivedFilter !== 'true'}
          showSectionTitle={showLiveHero}
          goLivePendingId={
            goLiveMutation.isPending
              ? goLiveMutation.variables
              : undefined
          }
          goLiveDisabled={!canMutateWithEntitlements(listEnvelope)}
          onArchive={setArchiveRecord}
          onGoLive={(record) => {
            goLiveMutation.mutate(record.id, {
              onSuccess: () =>
                showSuccess(formatGrowingJackpotLiveSessionHint(t)),
              onError: (error) =>
                showError(
                  error instanceof Error
                    ? error.message
                    : t('growingJackpot.couldNotGoLive'),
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
            count: recordsResult?.total ?? 0,
            page: recordsPage,
            onPageChange: setRecordsPage,
            rowsPerPage: GROWING_JACKPOT_HISTORY_PAGE_SIZE,
          }}
        />
      </SessionHistoryPanel>
      <GrowingJackpotCreateDialog
        accountId={accountId}
        open={createDialogOpen}
        onClose={() => setCreateDialogOpen(false)}
      />
      <GrowingJackpotArchiveDialog
        accountId={accountId}
        open={archiveRecord !== null}
        record={archiveRecord}
        onClose={() => setArchiveRecord(null)}
      />
    </>
  )
}
