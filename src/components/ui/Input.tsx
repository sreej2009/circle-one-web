import { forwardRef, useId, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes } from 'react'
import { ChevronDown } from 'lucide-react'
import { cn } from '@/lib/format'

interface FieldProps {
  label: string
  error?: string
  hint?: ReactNode
  optional?: boolean
  className?: string
  hideLabel?: boolean
}

const controlBase =
  'block w-full rounded-xl border bg-white px-4 text-[0.95rem] text-ink placeholder:text-subtle transition-[border-color,box-shadow] outline-none focus:border-ink focus:ring-4 focus:ring-ink/5 disabled:bg-sand disabled:text-muted'

const errorCls = 'border-danger focus:border-danger focus:ring-danger/10'

function FieldShell({ id, label, error, hint, optional, className, hideLabel, children }: FieldProps & { id: string; children: ReactNode }) {
  return (
    <div className={cn('min-w-0', className)}>
      <label htmlFor={id} className={cn('mb-1.5 flex items-baseline justify-between gap-2 text-sm font-medium', hideLabel && 'sr-only')}>
        <span>{label}</span>
        {optional && <span className="text-xs font-normal text-subtle">Optional</span>}
      </label>
      {children}
      {error ? (
        <p id={`${id}-error`} className="mt-1.5 text-[0.8rem] font-medium text-danger" role="alert">
          {error}
        </p>
      ) : hint ? (
        <p id={`${id}-hint`} className="mt-1.5 text-[0.8rem] text-muted">
          {hint}
        </p>
      ) : null}
    </div>
  )
}

export type InputProps = FieldProps & Omit<InputHTMLAttributes<HTMLInputElement>, 'className'> & { prefix?: ReactNode; inputClassName?: string }

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input({ label, error, hint, optional, className, hideLabel, prefix, inputClassName, id, ...rest }, ref) {
  const autoId = useId()
  const fieldId = id ?? autoId
  return (
    <FieldShell id={fieldId} label={label} error={error} hint={hint} optional={optional} className={className} hideLabel={hideLabel}>
      <div className="relative">
        {prefix && <span className="pointer-events-none absolute inset-y-0 left-4 flex items-center text-[0.95rem] text-muted">{prefix}</span>}
        <input
          ref={ref}
          id={fieldId}
          aria-invalid={!!error || undefined}
          aria-describedby={error ? `${fieldId}-error` : hint ? `${fieldId}-hint` : undefined}
          className={cn(controlBase, 'h-12', error ? errorCls : 'border-line', prefix ? 'pl-13' : '', inputClassName)}
          {...rest}
        />
      </div>
    </FieldShell>
  )
})

export type SelectProps = FieldProps & Omit<SelectHTMLAttributes<HTMLSelectElement>, 'className'> & { placeholder?: string; options: { value: string; label: string; disabled?: boolean }[] }

export const Select = forwardRef<HTMLSelectElement, SelectProps>(function Select({ label, error, hint, optional, className, hideLabel, id, options, placeholder, ...rest }, ref) {
  const autoId = useId()
  const fieldId = id ?? autoId
  return (
    <FieldShell id={fieldId} label={label} error={error} hint={hint} optional={optional} className={className} hideLabel={hideLabel}>
      <div className="relative">
        <select
          ref={ref}
          id={fieldId}
          aria-invalid={!!error || undefined}
          aria-describedby={error ? `${fieldId}-error` : hint ? `${fieldId}-hint` : undefined}
          className={cn(controlBase, 'h-12 appearance-none pr-10', error ? errorCls : 'border-line', !rest.value && 'text-subtle')}
          {...rest}
        >
          {placeholder && (
            <option value="" disabled>
              {placeholder}
            </option>
          )}
          {options.map((o) => (
            <option key={o.value} value={o.value} disabled={o.disabled} className="text-ink">
              {o.label}
            </option>
          ))}
        </select>
        <ChevronDown className="pointer-events-none absolute top-1/2 right-3.5 size-4 -translate-y-1/2 text-muted" aria-hidden />
      </div>
    </FieldShell>
  )
})

export type TextareaProps = FieldProps & Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, 'className'>

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(function Textarea({ label, error, hint, optional, className, hideLabel, id, ...rest }, ref) {
  const autoId = useId()
  const fieldId = id ?? autoId
  return (
    <FieldShell id={fieldId} label={label} error={error} hint={hint} optional={optional} className={className} hideLabel={hideLabel}>
      <textarea
        ref={ref}
        id={fieldId}
        aria-invalid={!!error || undefined}
        className={cn(controlBase, 'min-h-32 py-3 leading-relaxed', error ? errorCls : 'border-line')}
        {...rest}
      />
    </FieldShell>
  )
})

/** Segmented radio group, e.g. gender or payment method. */
export function RadioChips<T extends string>({
  label,
  name,
  value,
  onChange,
  options,
  error,
  className,
}: {
  label: string
  name: string
  value: T | ''
  onChange: (v: T) => void
  options: { value: T; label: string }[]
  error?: string
  className?: string
}) {
  const id = useId()
  return (
    <fieldset className={cn('min-w-0', className)} aria-describedby={error ? `${id}-error` : undefined}>
      <legend className="mb-1.5 text-sm font-medium">{label}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map((o) => (
          <label
            key={o.value}
            className={cn(
              'relative cursor-pointer rounded-full border px-4 py-2.5 text-sm font-medium transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ink has-[:focus-visible]:ring-offset-2',
              value === o.value ? 'border-ink bg-ink text-white' : error ? 'border-danger/60 hover:border-ink/40' : 'border-line hover:border-ink/40',
            )}
          >
            <input type="radio" name={name} value={o.value} checked={value === o.value} onChange={() => onChange(o.value)} className="sr-only" />
            {o.label}
          </label>
        ))}
      </div>
      {error && (
        <p id={`${id}-error`} className="mt-1.5 text-[0.8rem] font-medium text-danger" role="alert">
          {error}
        </p>
      )}
    </fieldset>
  )
}
