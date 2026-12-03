import { type InputHTMLAttributes, type SelectHTMLAttributes, type TextareaHTMLAttributes, forwardRef } from 'react'
import clsx from 'clsx'
import { HelpTip } from './HelpTip'

interface FieldWrapperProps {
  label?: string
  // 라벨 옆 (?) 도움말
  help?: string
  error?: string
  hint?: string
}

const fieldBase =
  'w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 shadow-xs transition-shadow placeholder:text-slate-400 hover:border-slate-300 focus:border-brand-500 focus:outline-none focus:ring-4 focus:ring-brand-500/15 read-only:bg-slate-50 disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-500'

interface InputProps extends InputHTMLAttributes<HTMLInputElement>, FieldWrapperProps {}

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  { label, help, error, hint, className, id, ...rest },
  ref,
) {
  return (
    <label className="flex flex-col gap-1.5 text-sm" htmlFor={id}>
      {label && (
        <span className="flex items-center gap-1 text-[13px] font-semibold text-slate-700">
          {label}
          {help && <HelpTip text={help} />}
        </span>
      )}
      <input
        ref={ref}
        id={id}
        className={clsx(fieldBase, error && 'border-red-400 focus:border-red-500 focus:ring-red-500/15', className)}
        {...rest}
      />
      {hint && !error && <span className="text-xs text-slate-400">{hint}</span>}
      {error && <span className="text-xs text-red-600">{error}</span>}
    </label>
  )
})

interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement>, FieldWrapperProps {}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(function Textarea(
  { label, help, error, hint, className, id, rows = 5, ...rest },
  ref,
) {
  return (
    <label className="flex flex-col gap-1.5 text-sm" htmlFor={id}>
      {label && (
        <span className="flex items-center gap-1 text-[13px] font-semibold text-slate-700">
          {label}
          {help && <HelpTip text={help} />}
        </span>
      )}
      <textarea
        ref={ref}
        id={id}
        rows={rows}
        className={clsx(fieldBase, error && 'border-red-400 focus:border-red-500 focus:ring-red-500/15', className)}
        {...rest}
      />
      {hint && !error && <span className="text-xs text-slate-400">{hint}</span>}
      {error && <span className="text-xs text-red-600">{error}</span>}
    </label>
  )
})

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement>, FieldWrapperProps {
  options: { value: string; label: string }[]
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(function Select(
  { label, help, error, hint, className, id, options, ...rest },
  ref,
) {
  return (
    <label className="flex flex-col gap-1.5 text-sm" htmlFor={id}>
      {label && (
        <span className="flex items-center gap-1 text-[13px] font-semibold text-slate-700">
          {label}
          {help && <HelpTip text={help} />}
        </span>
      )}
      <select
        ref={ref}
        id={id}
        className={clsx(fieldBase, error && 'border-red-400 focus:border-red-500 focus:ring-red-500/15', className)}
        {...rest}
      >
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
      {hint && !error && <span className="text-xs text-slate-400">{hint}</span>}
      {error && <span className="text-xs text-red-600">{error}</span>}
    </label>
  )
})
