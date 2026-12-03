import { ChevronLeft, ChevronRight } from 'lucide-react'
import { Button } from './Button'

interface PaginationProps {
  page: number
  hasNext: boolean
  onPrev: () => void
  onNext: () => void
}

export function Pagination({ page, hasNext, onPrev, onNext }: PaginationProps) {
  if (page === 0 && !hasNext) return null
  return (
    <div className="flex items-center justify-center gap-2 py-6">
      <Button variant="secondary" size="sm" onClick={onPrev} disabled={page === 0} className="pl-2">
        <ChevronLeft className="h-4 w-4" />
        이전
      </Button>
      <span className="min-w-16 rounded-lg bg-white px-3 py-1.5 text-center text-[13px] font-semibold tabular-nums text-slate-700 shadow-xs ring-1 ring-inset ring-slate-200">
        {page + 1}
      </span>
      <Button variant="secondary" size="sm" onClick={onNext} disabled={!hasNext} className="pr-2">
        다음
        <ChevronRight className="h-4 w-4" />
      </Button>
    </div>
  )
}
