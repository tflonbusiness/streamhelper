import type { BonusBuyRecord } from '@/api/bonus-buy'
import { BonusBuyHistorySessionCard } from '@/components/bonus-buy/bonus-buy-page/BonusBuyHistorySessionCard'
import { SessionHistoryList, type SessionHistoryPagination } from '@/components/session/SessionHistoryList'

export type BonusBuyHistoryListPagination = SessionHistoryPagination

type BonusBuyHistoryListProps = {
  records: BonusBuyRecord[]
  loading?: boolean
  emptyMessage?: React.ReactNode
  toolbar?: React.ReactNode
  pagination?: BonusBuyHistoryListPagination
  showArchiveAction?: boolean
  showGoLiveAction?: boolean
  showSectionTitle?: boolean
  goLivePendingId?: number
  goLiveDisabled?: boolean
  onArchive: (record: BonusBuyRecord) => void
  onGoLive: (record: BonusBuyRecord) => void
}

export function BonusBuyHistoryList({
  records,
  showArchiveAction = true,
  showGoLiveAction = true,
  showSectionTitle = true,
  goLivePendingId,
  goLiveDisabled,
  onArchive,
  onGoLive,
  ...listProps
}: BonusBuyHistoryListProps) {
  return (
    <SessionHistoryList {...listProps} empty={!records.length} showSectionTitle={showSectionTitle}>
      {records.map((record) => (
        <BonusBuyHistorySessionCard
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
