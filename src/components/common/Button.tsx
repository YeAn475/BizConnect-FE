import { type ButtonHTMLAttributes, forwardRef } from 'react'
import clsx from 'clsx'

type Variant = 'primary' | 'secondary' | 'danger' | 'ghost'
type Size = 'sm' | 'md'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant
  size?: Size
  loading?: boolean
}

const variantClasses: Record<Variant, string> = {
  primary:
    'bg-gradient-to-b from-brand-500 to-brand-600 text-white shadow-brand ring-1 ring-inset ring-brand-700/30 hover:from-brand-600 hover:to-brand-700 disabled:from-slate-300 disabled:to-slate-300 disabled:shadow-none disabled:ring-0',
  secondary:
    'bg-white text-slate-700 shadow-xs ring-1 ring-inset ring-slate-200 hover:bg-slate-50 hover:ring-slate-300 hover:text-slate-900 disabled:text-slate-300 disabled:hover:bg-white',
  danger:
    'bg-gradient-to-b from-red-500 to-red-600 text-white shadow-xs ring-1 ring-inset ring-red-700/30 hover:from-red-600 hover:to-red-700 disabled:from-red-200 disabled:to-red-200 disabled:ring-0',
  ghost: 'bg-transparent text-slate-600 hover:bg-slate-900/5 hover:text-slate-900 disabled:text-slate-300',
}

const sizeClasses: Record<Size, string> = {
  sm: 'h-8 px-3 text-[13px]',
  md: 'h-10 px-4 text-sm',
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { variant = 'primary', size = 'md', loading, className, children, disabled, ...rest },
  ref,
) {
  return (
    <button
      ref={ref}
      disabled={disabled || loading}
      className={clsx(
        'inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-lg font-semibold transition-all duration-150',
        'focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-500/25 active:translate-y-px disabled:cursor-not-allowed disabled:active:translate-y-0',
        variantClasses[variant],
        sizeClasses[size],
        className,
      )}
      {...rest}
    >
      {loading && (
        <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-current border-t-transparent" />
      )}
      {children}
    </button>
  )
})
