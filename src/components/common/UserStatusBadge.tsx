import clsx from 'clsx'
import { userStatusDotClass } from '@/lib/userStatus'

/** 근무 상태 표시 (점 + 이름). compact면 점만 표시하고 이름은 툴팁으로 */
export function UserStatusBadge({ status, compact = false }: { status: string | null | undefined; compact?: boolean }) {
  if (!status) return null
  return (
    <span className="inline-flex items-center gap-1 text-xs text-slate-500" title={status}>
      <span className={clsx('h-2 w-2 shrink-0 rounded-full', userStatusDotClass(status))} aria-hidden />
      {compact ? <span className="sr-only">{status}</span> : status}
    </span>
  )
}
