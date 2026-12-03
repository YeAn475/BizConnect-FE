import type { ReactNode } from 'react'
import { Inbox, type LucideIcon } from 'lucide-react'

interface EmptyStateProps {
  title: string
  description?: string
  action?: ReactNode
  icon?: LucideIcon
}

export function EmptyState({ title, description, action, icon: Icon = Inbox }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center gap-2 rounded-2xl border border-dashed border-slate-300/80 bg-white/70 px-6 py-16 text-center">
      <span className="mb-2 flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-b from-slate-50 to-slate-100 text-slate-400 ring-1 ring-slate-200">
        <Icon className="h-6 w-6" strokeWidth={1.75} />
      </span>
      <p className="text-[15px] font-semibold text-slate-800">{title}</p>
      {description && <p className="max-w-md text-sm leading-relaxed text-slate-500">{description}</p>}
      {action && <div className="mt-3">{action}</div>}
    </div>
  )
}
