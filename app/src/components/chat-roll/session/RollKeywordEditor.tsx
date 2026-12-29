import {KeywordGlyph} from '@/components/Icons'
import { EditGlyph as EditRounded, ConfirmGlyph as CheckRounded } from '@/components/Icons'
import { useEffect, useRef, useState } from 'react'
import { CircularProgress, IconButton } from '@mui/material'
import { useTranslation } from 'react-i18next'

export function RollKeywordEditor({
  value,
  version,
  disabled,
  onSave,
}: {
  value: string
  version?: number
  disabled: boolean
  onSave: (word: string, version?: number) => Promise<void>
}) {
  const { t } = useTranslation()
  const [edit, setEdit] = useState<{ word: string; version?: number } | null>(null)
  const [saved, setSaved] = useState(false)
  const [busy, setBusy] = useState(false)
  const input = useRef<HTMLInputElement>(null)
  const word = edit?.word ?? value
  const invalid = !word.trim()
  useEffect(() => {
    if (saved) {
      const timer = setTimeout(() => setSaved(false), 1800)
      return () => clearTimeout(timer)
    }
  }, [saved])
  const cancel = () => {
    setEdit(null)
    input.current?.blur()
  }
  async function submit() {
    if (invalid || busy || disabled) return
    if (word.trim() === value) {
      cancel()
      return
    }
    setBusy(true)
    try {
      await onSave(word.trim(), edit?.version)
      setSaved(true)
      cancel()
    } catch {
      input.current?.focus()
    } finally {
      setBusy(false)
    }
  }
  return (
    <div
      className="cr-word"
      data-saved={saved}
      data-invalid={invalid}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget) && !busy) setEdit(null)
      }}
    >
      <label>
        <span aria-live="polite"><KeywordGlyph size={14}/>
          {t(
            invalid
              ? 'chatRoll.keywordRequired'
              : saved
                ? 'chatRoll.savedWord'
                : 'chatRoll.keywordLabel',
          )}
        </span>
        <input
          aria-label={t('chatRoll.keywordLabel')}
          ref={input}
          maxLength={32}
          spellCheck={false}
          autoComplete="off"
          disabled={disabled && !busy}
          readOnly={busy}
          value={word}
          aria-invalid={invalid}
          onChange={(e) => {
            setSaved(false)
            setEdit({ word: e.target.value, version: edit ? edit.version : version })
          }}
          onKeyDown={(e) => {
            if (e.nativeEvent.isComposing || busy) return
            if (e.key === 'Escape') {
              e.preventDefault()
              cancel()
            }
            if (e.key === 'Enter') {
              e.preventDefault()
              void submit()
            }
          }}
        />
      </label>
      <IconButton
        size="small"
        aria-label={t(edit ? 'common.save' : 'common.edit')}
        disabled={disabled || invalid || busy}
        onMouseDown={(e) => e.preventDefault()}
        onClick={() => (edit ? void submit() : input.current?.select())}
      >
        {busy ? (
          <CircularProgress size={16} />
        ) : edit || saved ? (
          <CheckRounded fontSize="small" />
        ) : (
          <EditRounded className="cr-pencil" fontSize="small" />
        )}
      </IconButton>
    </div>
  )
}
