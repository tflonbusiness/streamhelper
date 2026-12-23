import type { PrizeSpinRecord } from '@/api/prize-spin'
import { PrizeSpinHistorySessionCard } from '@/components/prize-spin/prize-spin-page/PrizeSpinHistorySessionCard'
import { SessionHistoryList, type SessionHistoryPagination } from '@/components/session/SessionHistoryList'

export type PrizeSpinHistoryListPagination = SessionHistoryPagination

type PrizeSpinHistoryListProps = {
  records: PrizeSpinRecord[]
  loading?: boolean
  emptyMessage?: React.ReactNode
  toolbar?: React.ReactNode
  pagination?: PrizeSpinHistoryListPagination
  showArchiveAction?: boolean
  showGoLiveAction?: boolean
  showSectionTitle?: boolean
  goLivePendingId?: number
  copyDisabled?: boolean
  goLiveDisabled?: boolean
  onArchive: (record: PrizeSpinRecord) => void
  onCopy: (record: PrizeSpinRecord) => void
  onGoLive: (record: PrizeSpinRecord) => void
}

export function PrizeSpinHistoryList({
  records,
  showArchiveAction = true,
  showGoLiveAction = true,
  showSectionTitle,
  goLivePendingId,
  goLiveDisabled,
  onArchive,
  onCopy,
  copyDisabled,
  onGoLive,
  ...listProps
}: PrizeSpinHistoryListProps) {
  return (
    <SessionHistoryList {...listProps} empty={!records.length} showSectionTitle={showSectionTitle}>
      {records.map((record) => (
        <PrizeSpinHistorySessionCard
          key={record.id}
          record={record}
          showArchiveAction={showArchiveAction}
          showGoLiveAction={showGoLiveAction}
          goLivePending={goLivePendingId === record.id}
          goLiveDisabled={goLiveDisabled}
          onArchive={onArchive}
          copyDisabled={copyDisabled}
          onCopy={onCopy}
          onGoLive={onGoLive}
        />
      ))}
    </SessionHistoryList>
  )
}
