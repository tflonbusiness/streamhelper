import type { GrowingJackpotRecord } from '@/api/growing-jackpot'
import { GrowingJackpotHistorySessionCard } from '@/components/growing-jackpot/growing-jackpot-page/GrowingJackpotHistorySessionCard'
import { SessionHistoryList, type SessionHistoryPagination } from '@/components/session/SessionHistoryList'

export type GrowingJackpotHistoryListPagination = SessionHistoryPagination

type GrowingJackpotHistoryListProps = {
  records: GrowingJackpotRecord[]
  loading?: boolean
  emptyMessage?: React.ReactNode
  toolbar?: React.ReactNode
  pagination?: GrowingJackpotHistoryListPagination
  showArchiveAction?: boolean
  showGoLiveAction?: boolean
  showSectionTitle?: boolean
  goLivePendingId?: number
  goLiveDisabled?: boolean
  onArchive: (record: GrowingJackpotRecord) => void
  onGoLive: (record: GrowingJackpotRecord) => void
}

export function GrowingJackpotHistoryList({
  records,
  showArchiveAction,
  showGoLiveAction,
  showSectionTitle,
  goLivePendingId,
  goLiveDisabled,
  onArchive,
  onGoLive,
  ...listProps
}: GrowingJackpotHistoryListProps) {
  return (
    <SessionHistoryList {...listProps} empty={!records.length} showSectionTitle={showSectionTitle}>
      {records.map((record) => (
        <GrowingJackpotHistorySessionCard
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
