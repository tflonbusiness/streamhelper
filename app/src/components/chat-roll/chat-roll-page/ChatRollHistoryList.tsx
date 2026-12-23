import type { ChatRollRecord } from '@/api/chat-roll'
import { ChatRollHistorySessionCard } from '@/components/chat-roll/chat-roll-page/ChatRollHistorySessionCard'
import { SessionHistoryList, type SessionHistoryPagination } from '@/components/session/SessionHistoryList'

export type ChatRollHistoryListPagination = SessionHistoryPagination

type ChatRollHistoryListProps = {
  records: ChatRollRecord[]
  loading?: boolean
  emptyMessage?: React.ReactNode
  toolbar?: React.ReactNode
  pagination?: ChatRollHistoryListPagination
  showArchiveAction?: boolean
  showGoLiveAction?: boolean
  showSectionTitle?: boolean
  goLivePendingId?: number
  goLiveDisabled?: boolean
  onArchive: (record: ChatRollRecord) => void
  onGoLive: (record: ChatRollRecord) => void
}

export function ChatRollHistoryList({
  records,
  showArchiveAction = true,
  showGoLiveAction = true,
  showSectionTitle = true,
  goLivePendingId,
  goLiveDisabled,
  onArchive,
  onGoLive,
  ...listProps
}: ChatRollHistoryListProps) {
  return (
    <SessionHistoryList {...listProps} empty={!records.length} showSectionTitle={showSectionTitle}>
      {records.map((record) => (
        <ChatRollHistorySessionCard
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
