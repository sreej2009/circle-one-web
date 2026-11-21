import { useRef, type ClipboardEvent, type KeyboardEvent } from 'react'
import { cn } from '@/lib/format'

/**
 * Segmented one-time-code input. Supports paste, backspace navigation and
 * SMS autofill (`autocomplete="one-time-code"` on the first box).
 */
export function OTPInput({ length = 6, value, onChange, onComplete, error, disabled, autoFocus }: {
  length?: number
  value: string
  onChange: (v: string) => void
  onComplete?: (v: string) => void
  error?: boolean
  disabled?: boolean
  autoFocus?: boolean
}) {
  const refs = useRef<(HTMLInputElement | null)[]>([])
  const digits = Array.from({ length }, (_, i) => value[i] ?? '')

  const commit = (next: string) => {
    const clean = next.replace(/\D/g, '').slice(0, length)
    onChange(clean)
    if (clean.length === length) onComplete?.(clean)
    return clean
  }

  const focus = (i: number) => refs.current[Math.max(0, Math.min(length - 1, i))]?.focus()

  const handleInput = (i: number, raw: string) => {
    const typed = raw.replace(/\D/g, '')
    if (!typed) return
    if (typed.length > 1) {
      // Autofill or paste into a single box.
      const clean = commit(value.slice(0, i) + typed)
      focus(clean.length)
      return
    }
    const arr = digits.slice()
    arr[i] = typed
    commit(arr.join(''))
    focus(i + 1)
  }

  const handleKey = (i: number, e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace') {
      e.preventDefault()
      // Digits are always a contiguous prefix, so truncating is enough.
      if (digits[i]) {
        onChange(value.slice(0, i))
      } else {
        onChange(value.slice(0, Math.max(0, i - 1)))
        focus(i - 1)
      }
    } else if (e.key === 'ArrowLeft') focus(i - 1)
    else if (e.key === 'ArrowRight') focus(i + 1)
  }

  const handlePaste = (e: ClipboardEvent) => {
    e.preventDefault()
    const clean = commit(e.clipboardData.getData('text'))
    focus(clean.length)
  }

  return (
    <div className="flex justify-between gap-2 sm:gap-3" role="group" aria-label={`${length}-digit verification code`}>
      {digits.map((d, i) => (
        <input
          key={i}
          ref={(el) => {
            refs.current[i] = el
          }}
          value={d}
          onChange={(e) => handleInput(i, e.target.value)}
          onKeyDown={(e) => handleKey(i, e)}
          onPaste={handlePaste}
          onFocus={(e) => e.target.select()}
          inputMode="numeric"
          autoComplete={i === 0 ? 'one-time-code' : 'off'}
          maxLength={i === 0 ? length : 1}
          disabled={disabled}
          autoFocus={autoFocus && i === 0}
          aria-label={`Digit ${i + 1}`}
          aria-invalid={error || undefined}
          className={cn(
            'aspect-[4/5] w-full max-w-14 min-w-0 rounded-xl border bg-white text-center font-display text-2xl font-semibold tabular-nums transition-[border-color,box-shadow] outline-none focus:border-ink focus:ring-4 focus:ring-ink/5 disabled:bg-sand',
            error ? 'border-danger text-danger' : d ? 'border-ink/60' : 'border-line',
          )}
        />
      ))}
    </div>
  )
}
