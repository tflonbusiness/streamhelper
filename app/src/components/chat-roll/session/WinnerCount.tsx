import { useState } from 'react'
import { useTranslation } from 'react-i18next'

export function WinnerCount({
  count,
  maximum,
  onChange,
  disabled,
}: {
  count: number
  maximum: number
  onChange: (n: number) => void
  disabled: boolean
}) {
  const { t } = useTranslation()
  const [input, setInput] = useState<string | null>(null)
  const label = t('chatRoll.drawCount')
  const limit = Math.max(1, Math.min(100, maximum))
  const clamp = (n: number) => Math.max(1, Math.min(limit, Math.trunc(n) || 1))
  function commit(text: string) {
    const next = clamp(Number(text))
    if (text && next !== count) onChange(next)
    setInput(null)
  }
  return (
    <div className="cr-count">
      <label htmlFor="cr-count-number">{label}</label>
      <input
        type="range"
        style={{
          background:
            'linear-gradient(to right, var(--ice) ' +
            (limit === 1 ? 0 : (100 * (Math.min(count, limit) - 1)) / (limit - 1)) +
            '%,#a2c6ec35 0) center / 100% 5px no-repeat',
        }}
        min={1}
        max={limit}
        value={Math.min(limit, count)}
        disabled={disabled || limit <= 1}
        step={1}
        aria-label={label}
        onChange={(event) => onChange(Number(event.target.value))}
      />
      <input
        id="cr-count-number"
        type="number"
        inputMode="numeric"
        min={1}
        max={limit}
        step={1}
        disabled={disabled}
        value={input ?? count}
        aria-invalid={count > limit}
        onFocus={(e) => e.target.select()}
        onChange={(event) => {
          const text = event.target.value
          setInput(text)
          if (text && Number(text) === clamp(Number(text))) onChange(Number(text))
        }}
        onBlur={(event) => {
          if (input !== null) commit(event.currentTarget.value)
        }}
        onKeyDown={(event) => {
          if (event.key === 'Enter') {
            event.preventDefault()
            event.currentTarget.blur()
          }
        }}
      />
    </div>
  )
}
