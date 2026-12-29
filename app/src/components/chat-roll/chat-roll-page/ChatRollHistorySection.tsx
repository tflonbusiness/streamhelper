import { useTranslation } from 'react-i18next'
import { useEffect, useMemo, useState } from 'react'
import {
  isChatRollArchived,
  type ChatRollArchivedFilter,
  type ChatRollRecord,
} from '@/api/chat-roll'
import { ChatRollArchiveDialog } from '@/components/chat-roll/chat-roll-page/ChatRollArchiveDialog'
import { ChatRollCreateDialog } from '@/components/chat-roll/chat-roll-page/ChatRollCreateDialog'
import { ChatRollHistoryList } from '@/components/chat-roll/chat-roll-page/ChatRollHistoryList'
import { ChatRollHistoryLiveHero } from '@/components/chat-roll/chat-roll-page/ChatRollHistoryLiveHero'
import { formatChatRollLiveSessionHint } from '@/components/chat-roll/chat-roll-page/chat-roll-page-utils'
import { CHAT_ROLL_HISTORY_PAGE_SIZE } from '@/components/chat-roll/chat-roll-page/chat-roll-page-utils'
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
import { useChatRolls, useGoLiveChatRoll } from '@/queries/use-chat-rolls'

type ChatRollHistorySectionProps = {
  accountId: number
}

const LIVE_PEEK_LIMIT = 50

function findLiveRecord(records: ChatRollRecord[]): ChatRollRecord | null {
  return (
    records.find(
      (record) => record.status === 'live' && !isChatRollArchived(record),
    ) ?? null
  )
}

export const ChatRollHistorySection = ({
  accountId,
}: ChatRollHistorySectionProps) => {
  const { t } = useTranslation()
  const { showError, showSuccess } = useNotification()
  const goLiveMutation = useGoLiveChatRoll(accountId)
  const [createDialogOpen, setCreateDialogOpen] = useState(false)
  const [archiveDialogRecord, setArchiveDialogRecord] =
    useState<ChatRollRecord | null>(null)
  const [archivedFilter, setArchivedFilter] =
    useState<ChatRollArchivedFilter>('false')
  const [recordsPage, setRecordsPage] = useState(1)

  const showLiveHero = archivedFilter !== 'true'

  const {
    data: recordsResult,
    isLoading: loadingRecords,
    isFetching: fetchingRecords,
    error: recordsQueryError,
  } = useChatRolls(accountId, {
    archived: archivedFilter,
    page: recordsPage,
    limit: CHAT_ROLL_HISTORY_PAGE_SIZE,
  })

  const {
    data: activePeekResult,
    isLoading: loadingLivePeek,
    isFetching: fetchingLivePeek,
  } = useChatRolls(showLiveHero ? accountId : undefined, {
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
    isOverLimit(listEnvelope) || isAtSessionCap(listEnvelope, 'chatRoll')
  const recordsTotal =
    typeof recordsResult?.total === 'number'
      ? recordsResult.total
      : records.length

  const liveRecord = useMemo(
    () => (showLiveHero ? findLiveRecord(activePeekResult?.records ?? []) : null),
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
      ? t('chatRoll.noArchived')
      : liveRecord && records.length <= 1 && listRecords.length === 0
        ? t('chatRoll.historyNoOtherSessions')
        : t('chatRoll.noSessions')

  useEffect(() => {
    if (!recordsQueryError) {
      return
    }

    showError(t('chatRoll.couldNotLoadHistory'))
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
        <EntitlementNoticesSection placement="standalone" envelope={listEnvelope} module="chatRoll" />
        {showLiveHero ? (
          <ChatRollHistoryLiveHero
            record={liveRecord}
            loading={heroLoading && !liveRecord}
          />
        ) : null}
        <ChatRollHistoryList
          records={listRecords}
          loading={listLoading}
          emptyMessage={listEmptyMessage}
          showArchiveAction={archivedFilter !== 'true'}
          showGoLiveAction={archivedFilter !== 'true'}
          showSectionTitle={showLiveHero}
          goLiveDisabled={!canGoLiveModuleSession(listEnvelope, 'chatRoll')}
          onArchive={setArchiveDialogRecord}
          goLivePendingId={
            goLiveMutation.isPending ? goLiveMutation.variables : undefined
          }
          onGoLive={(record) => {
            goLiveMutation.mutate(record.id, {
              onSuccess: (updated) =>
                showSuccess(
                  formatChatRollLiveSessionHint(
                    t,
                    updated.isAcceptingParticipants,
                  ),
                ),
              onError: (error) =>
                showError(
                  error instanceof Error
                    ? error.message
                    : t('chatRoll.couldNotGoLive'),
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
            rowsPerPage: CHAT_ROLL_HISTORY_PAGE_SIZE,
          }}
        />
      </SessionHistoryPanel>
      <ChatRollArchiveDialog
        accountId={accountId}
        open={!!archiveDialogRecord}
        record={archiveDialogRecord}
        onClose={() => setArchiveDialogRecord(null)}
      />
      <ChatRollCreateDialog
        accountId={accountId}
        open={createDialogOpen}
        onClose={() => setCreateDialogOpen(false)}
        onCreated={() => setRecordsPage(1)}
      />
    </>
  )
}
