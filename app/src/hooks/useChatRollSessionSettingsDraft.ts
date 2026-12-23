import { useMemo, useState } from 'react'
import type { ChatRollRecord } from '@/api/chat-roll'
import {
  chatRollSettingsDraftFromRecord,
  areChatRollSettingsDraftsEqual,
  type ChatRollSessionSettingsDraft as Draft,
} from '@/lib/chat-roll-session-settings'

// Keep the version the user actually edited. A poll must never silently
// rebase unsaved edits over changes from another device.
export function useChatRollSessionSettingsDraft(record: ChatRollRecord, saving: boolean) {
  const saved = useMemo(() => chatRollSettingsDraftFromRecord(record), [record])
  const [local, setLocal] = useState<{ draft: Draft; base: ChatRollRecord } | null>(null)
  const draft = local?.draft ?? saved
  function updateDraft(change: (draft: Draft) => Draft) {
    setLocal((prev) => {
      const next = change(prev?.draft ?? saved)
      return !saving && areChatRollSettingsDraftsEqual(next, saved)
        ? null
        : { draft: next, base: prev?.base ?? record }
    })
  }
  function resetDraft(sent?: Draft, result?: ChatRollRecord) {
    setLocal((prev) =>
      !sent || !prev || prev.draft === sent ? null : { ...prev, base: result ?? prev.base },
    )
  }
  return { draft, base: local?.base ?? record, isDirty: !!local, resetDraft, updateDraft }
}
