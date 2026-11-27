import clsx from 'clsx'
import { formatBadgeCount } from '@/lib/badge'

interface CountBadgeProps {
  count: number
  className?: string
}

/** 안 읽은 개수 배지 (빨간 원). 개수가 0이면 아무것도 렌더링하지 않음. */
export function CountBadge({ count, className }: CountBadgeProps) {
  const label = formatBadgeCount(count)
  if (!label) return null
  return (
    <span
      className={clsx(
        'inline-flex h-4.5 min-w-4.5 shrink-0 items-center justify-center rounded-full bg-red-500 px-1.5 text-[10px] font-bold leading-none text-white tabular-nums',
        className,
      )}
      aria-label={`안 읽음 ${label}개`}
    >
      {label}
    </span>
  )
}
