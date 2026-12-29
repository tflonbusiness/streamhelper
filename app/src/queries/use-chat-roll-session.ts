import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  archiveChatRoll,
  deleteAllChatRollParticipants,
  deleteAllChatRollWins,
  deleteChatRollParticipant,
  deleteChatRollWin,
  fetchChatRoll,
  fetchChatRollParticipants,
  fetchChatRollWins,
  deactivateChatRoll,
  goLiveChatRoll,
  patchChatRoll,
  rollChatRoll,
  type PatchChatRollInput,
} from '@/api/chat-roll'
import type { ChatRollRecord } from '@/api/chat-roll'
import { sortChatRollParticipantsForDisplay } from '@/lib/chat-roll'
import { pickEntitlementEnvelope, type EntitlementEnvelope } from '@/lib/entitlements'
import { chatRollKeys } from '@/queries/keys'

const SESSION_POLL_MS = 2000

export type ChatRollSessionData = {
  record: ChatRollRecord
  participants: Awaited<ReturnType<typeof fetchChatRollParticipants>>
  wins: Awaited<ReturnType<typeof fetchChatRollWins>>
  envelope?: EntitlementEnvelope
}

function sessionQueryKey(accountId: number, chatRollId: number) {
  return chatRollKeys.session(accountId, chatRollId)
}

async function fetchChatRollSession(
  accountId: number,
  chatRollId: number,
): Promise<ChatRollSessionData> {
  const [recordPayload, participants, wins] = await Promise.all([
    fetchChatRoll(accountId, chatRollId),
    fetchChatRollParticipants(accountId, chatRollId),
    fetchChatRollWins(accountId, chatRollId),
  ])
  const { data: record, envelope } = pickEntitlementEnvelope(recordPayload)
  return { record, participants, wins, envelope }
}

export function useChatRollSession(accountId: number | undefined, chatRollId: number) {
  return useQuery({
    queryKey: sessionQueryKey(accountId ?? 0, chatRollId),
    queryFn: () => fetchChatRollSession(accountId!, chatRollId),
    enabled: accountId !== undefined && Number.isFinite(chatRollId),
    refetchOnMount:'always',
    refetchInterval: (query) => {
      const status = query.state.data?.record.status
      return status === 'live' ? SESSION_POLL_MS : status === 'off_air' ? 8000 : false
    },
  })
}

function useInvalidateChatRollSession(accountId: number | undefined) {
  const queryClient = useQueryClient()

  return (chatRollId: number) => {
    if (accountId === undefined) {
      return
    }
    void queryClient.invalidateQueries({
      queryKey: sessionQueryKey(accountId, chatRollId),
    })
  }
}

function useInvalidateChatRollLists() {
  const queryClient = useQueryClient()
  return () => {
    void queryClient.invalidateQueries({ queryKey: chatRollKeys.lists() })
  }
}

export function usePatchChatRollSession(accountId: number | undefined, chatRollId: number) {
  const client = useQueryClient()
  const key = sessionQueryKey(accountId!, chatRollId)
  const invalidateLists = useInvalidateChatRollLists()
  return useMutation({
    scope: { id: 'settings-' + accountId + '-' + chatRollId },
    mutationFn: (body: PatchChatRollInput) => patchChatRoll(accountId!, chatRollId, body),
    onSuccess: async (record) => {
      await client.cancelQueries({ queryKey: key })
      client.setQueryData<ChatRollSessionData>(key, (current) =>
        current ? { ...current, record } : current,
      )
      invalidateLists()
    },
    onError: () => client.invalidateQueries({ queryKey: key }),
  })
}

export function useGoLiveChatRollSession(accountId: number | undefined, chatRollId: number) {
  const invalidateSession = useInvalidateChatRollSession(accountId)
  const invalidateLists = useInvalidateChatRollLists()

  return useMutation({
    mutationFn: () => goLiveChatRoll(accountId!, chatRollId),
    onSuccess: () => {
      invalidateSession(chatRollId)
      invalidateLists()
    },
  })
}

export function useDeactivateChatRollSession(
  accountId: number | undefined,
  chatRollId: number,
) {
  const invalidateSession = useInvalidateChatRollSession(accountId)
  const invalidateLists = useInvalidateChatRollLists()

  return useMutation({
    mutationFn: () => deactivateChatRoll(accountId!, chatRollId),
    onSuccess: () => {
      invalidateSession(chatRollId)
      invalidateLists()
    },
  })
}

export function useRollChatRoll(accountId: number | undefined, chatRollId: number) {
  const queryClient = useQueryClient()
  const invalidateSession = useInvalidateChatRollSession(accountId)

  return useMutation({
    mutationFn: (count: number) => rollChatRoll(accountId!, chatRollId, count),
    onSuccess: (batch) => {
      if (accountId === undefined) {
        return
      }
      queryClient.setQueryData<ChatRollSessionData>(
        sessionQueryKey(accountId, chatRollId),
        (current) => {
          if (!current) {
            return current
          }
          const winIds = new Set(current.wins.map((w) => w.id))
          const wins = [...current.wins, ...batch.filter((w) => !winIds.has(w.id))]
          const picked = new Set(batch.map((w) => w.participantId))
          const participants = sortChatRollParticipantsForDisplay(
            current.participants.map((participant) =>
              picked.has(participant.id)
                ? { ...participant, isEligibleForRoll: false }
                : participant,
            ),
          )
          return { ...current, wins, participants }
        },
      )
      invalidateSession(chatRollId)
    },
  })
}

export function useDeleteChatRollParticipant(
  accountId: number | undefined,
  chatRollId: number,
) {
  const invalidateSession = useInvalidateChatRollSession(accountId)

  return useMutation({
    mutationFn: (participantId: number) =>
      deleteChatRollParticipant(accountId!, chatRollId, participantId),
    onSuccess: () => invalidateSession(chatRollId),
  })
}

export function useDeleteAllChatRollParticipants(
  accountId: number | undefined,
  chatRollId: number,
) {
  const invalidateSession = useInvalidateChatRollSession(accountId)

  return useMutation({
    mutationFn: () => deleteAllChatRollParticipants(accountId!, chatRollId),
    onSuccess: () => invalidateSession(chatRollId),
  })
}

export function useDeleteChatRollWin(accountId: number | undefined, chatRollId: number) {
  const invalidateSession = useInvalidateChatRollSession(accountId)

  return useMutation({
    mutationFn: (winId: number) => deleteChatRollWin(accountId!, chatRollId, winId),
    onSuccess: () => invalidateSession(chatRollId),
  })
}

export function useDeleteAllChatRollWins(accountId: number | undefined, chatRollId: number) {
  const invalidateSession = useInvalidateChatRollSession(accountId)

  return useMutation({
    mutationFn: () => deleteAllChatRollWins(accountId!, chatRollId),
    onSuccess: () => invalidateSession(chatRollId),
  })
}

export function useArchiveChatRollSession(accountId: number | undefined, chatRollId: number) {
  const invalidateSession = useInvalidateChatRollSession(accountId)
  const invalidateLists = useInvalidateChatRollLists()

  return useMutation({
    mutationFn: () => archiveChatRoll(accountId!, chatRollId),
    onSuccess: () => {
      invalidateSession(chatRollId)
      invalidateLists()
    },
  })
}
