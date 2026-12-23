import type { FirstReactionRecord } from '@/api/first-reaction'
import { FirstReactionHistorySessionCard } from '@/components/first-reaction/first-reaction-page/FirstReactionHistorySessionCard'
import { SessionHistoryList, type SessionHistoryPagination } from '@/components/session/SessionHistoryList'

export type FirstReactionHistoryListPagination = SessionHistoryPagination

type FirstReactionHistoryListProps = {
  records: FirstReactionRecord[]
  loading?: boolean
  emptyMessage?: React.ReactNode
  toolbar?: React.ReactNode
  pagination?: FirstReactionHistoryListPagination
  showArchiveAction?: boolean
  showGoLiveAction?: boolean
  showSectionTitle?: boolean
  goLivePendingId?: number
  goLiveDisabled?: boolean
  onArchive: (record: FirstReactionRecord) => void
  onGoLive: (record: FirstReactionRecord) => void
}

export function FirstReactionHistoryList({
  records,
  showArchiveAction,
  showGoLiveAction,
  showSectionTitle,
  goLivePendingId,
  goLiveDisabled,
  onArchive,
  onGoLive,
  ...listProps
}: FirstReactionHistoryListProps) {
  return (
    <SessionHistoryList {...listProps} empty={!records.length} showSectionTitle={showSectionTitle}>
      {records.map((record) => (
        <FirstReactionHistorySessionCard
          key={record.id}
          record={record}
          showArchiveAction={showArchiveAction}
          showGoLiveAction={showGoLiveAction}
          goLivePending={goLivePendingId === record.id}
          goLiveDisabled={goLiveDisabled}
          onArchive={onArchive}
          onGoLive={onGoLive}
        />
      ))}
    </SessionHistoryList>
  )
}
