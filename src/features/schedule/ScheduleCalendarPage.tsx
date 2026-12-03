import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import clsx from 'clsx'
import { scheduleApi } from '@/api/scheduleApi'
import { useAuthStore } from '@/stores/useAuthStore'
import type { Schedule } from '@/types/schedule'
import { toDateKey, toLocalIsoString } from '@/lib/date'
import { getErrorMessage } from '@/lib/errorMessage'
import { PageHeader } from '@/components/common/PageHeader'
import { Card } from '@/components/common/Card'
import { Button } from '@/components/common/Button'

const WEEKDAYS = ['일', '월', '화', '수', '목', '금', '토']
const MAX_PER_DAY = 3

type Scope = 'ALL' | 'MINE'

function buildMonthGrid(viewDate: Date) {
  const year = viewDate.getFullYear()
  const month = viewDate.getMonth()
  const startOffset = new Date(year, month, 1).getDay()
  const gridStart = new Date(year, month, 1 - startOffset)

  return Array.from({ length: 42 }, (_, i) => {
    const date = new Date(gridStart.getFullYear(), gridStart.getMonth(), gridStart.getDate() + i)
    return { date, inCurrentMonth: date.getMonth() === month }
  })
}

/** 일정이 걸쳐 있는 모든 날짜에 표시 (여러 날 일정: 휴가·출장 등) */
function groupByDay(schedules: Schedule[], gridStart: Date, gridEnd: Date) {
  const map = new Map<string, Schedule[]>()
  for (const schedule of schedules) {
    const start = new Date(schedule.startedAt)
    // 종료가 자정 정각이면 그날은 포함하지 않음 (예: 11/28 00:00 종료 → 11/27까지)
    const end = new Date(new Date(schedule.endedAt).getTime() - 1)
    const cursor = new Date(Math.max(start.getTime(), gridStart.getTime()))
    cursor.setHours(0, 0, 0, 0)
    while (cursor <= end && cursor < gridEnd) {
      const key = toDateKey(cursor)
      const bucket = map.get(key) ?? []
      bucket.push(schedule)
      map.set(key, bucket)
      cursor.setDate(cursor.getDate() + 1)
    }
  }
  return map
}

export function ScheduleCalendarPage() {
  const navigate = useNavigate()
  const myUserNo = useAuthStore((s) => s.user?.userNo)
  const [schedules, setSchedules] = useState<Schedule[]>([])
  const [viewDate, setViewDate] = useState(() => new Date())
  const [scope, setScope] = useState<Scope>('ALL')
  const [loading, setLoading] = useState(true)

  const grid = useMemo(() => buildMonthGrid(viewDate), [viewDate])
  const gridStart = grid[0].date
  const gridEnd = useMemo(() => {
    const last = grid[grid.length - 1].date
    return new Date(last.getFullYear(), last.getMonth(), last.getDate() + 1)
  }, [grid])

  useEffect(() => {
    setLoading(true)
    scheduleApi
      .list({
        from: toLocalIsoString(gridStart),
        to: toLocalIsoString(gridEnd),
        userNo: scope === 'MINE' ? myUserNo : undefined,
      })
      .then(setSchedules)
      .catch((error) => toast.error(getErrorMessage(error)))
      .finally(() => setLoading(false))
    // gridStart는 gridEnd와 함께 바뀌므로 gridEnd만 의존성으로 충분
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [gridEnd, scope, myUserNo])

  const schedulesByDay = useMemo(() => groupByDay(schedules, gridStart, gridEnd), [schedules, gridStart, gridEnd])
  const todayKey = toDateKey(new Date())

  function goToNewSchedule(date: Date) {
    navigate('/schedules/new', { state: { date: toDateKey(date) } })
  }

  return (
    <div>
      <PageHeader title="일정" description="우리 회사 사람들의 일정을 함께 확인할 수 있습니다." />

      <Card className="mb-4 p-0">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 px-4 py-3">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setViewDate((d) => new Date(d.getFullYear(), d.getMonth() - 1, 1))}
              className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
              aria-label="이전 달"
            >
              <ChevronLeft className="h-4 w-4" strokeWidth={2} />
            </button>
            <p className="w-32 text-center text-sm font-semibold text-slate-900">
              {viewDate.getFullYear()}년 {viewDate.getMonth() + 1}월
            </p>
            <button
              onClick={() => setViewDate((d) => new Date(d.getFullYear(), d.getMonth() + 1, 1))}
              className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
              aria-label="다음 달"
            >
              <ChevronRight className="h-4 w-4" strokeWidth={2} />
            </button>
            <Button variant="ghost" size="sm" onClick={() => setViewDate(new Date())}>
              오늘
            </Button>
            {loading && (
              <span className="h-3 w-3 animate-spin rounded-full border-2 border-slate-300 border-t-slate-600" />
            )}
          </div>
          <div className="flex items-center gap-2">
            <div className="flex rounded-xl bg-slate-100 p-1 text-xs">
              {(['ALL', 'MINE'] as const).map((value) => (
                <button
                  key={value}
                  onClick={() => setScope(value)}
                  className={clsx(
                    'rounded-lg px-3 py-1.5 font-semibold transition-all',
                    scope === value ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500 hover:text-slate-800',
                  )}
                >
                  {value === 'ALL' ? '전체' : '내 일정'}
                </button>
              ))}
            </div>
            <Button size="sm" onClick={() => goToNewSchedule(new Date())}>
              일정 등록
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-7 border-b border-slate-100 bg-slate-50/60 text-center text-xs font-semibold text-slate-400">
          {WEEKDAYS.map((w, i) => (
            <div key={w} className={clsx('py-2.5', i === 0 && 'text-rose-400', i === 6 && 'text-brand-400')}>
              {w}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-7">
          {grid.map(({ date, inCurrentMonth }) => {
            const key = toDateKey(date)
            const daySchedules = schedulesByDay.get(key) ?? []
            const visible = daySchedules.slice(0, MAX_PER_DAY)
            const overflow = daySchedules.length - visible.length

            return (
              <button
                key={key}
                onClick={() => goToNewSchedule(date)}
                className={clsx(
                  'group flex min-h-28 flex-col items-stretch gap-1 border-b border-r border-slate-100 p-2 text-left transition-colors last:border-r-0 hover:bg-brand-50/40',
                  !inCurrentMonth && 'bg-slate-50/50',
                )}
              >
                <span
                  className={clsx(
                    'inline-flex h-6 w-6 items-center justify-center rounded-full text-xs font-medium',
                    key === todayKey
                      ? 'bg-gradient-to-b from-brand-500 to-brand-600 font-bold text-white shadow-brand'
                      : inCurrentMonth
                        ? 'text-slate-700'
                        : 'text-slate-300',
                  )}
                >
                  {date.getDate()}
                </span>
                <span className="flex flex-col gap-0.5">
                  {visible.map((schedule) => (
                    <Link
                      key={schedule.scheduleNo}
                      to={`/schedules/${schedule.scheduleNo}`}
                      onClick={(e) => e.stopPropagation()}
                      title={`${schedule.author} · ${schedule.title}`}
                      className={clsx(
                        'truncate rounded-md border-l-2 px-1.5 py-0.5 text-[11px] font-semibold transition-colors',
                        schedule.isMine
                          ? 'border-brand-500 bg-brand-50 text-brand-800 hover:bg-brand-100'
                          : 'border-slate-400 bg-slate-100/80 text-slate-700 hover:bg-slate-200/70',
                      )}
                    >
                      {!schedule.isMine && <span className="text-slate-400">{schedule.author} · </span>}
                      {schedule.title}
                    </Link>
                  ))}
                  {overflow > 0 && <span className="px-1 text-[11px] text-slate-400">+{overflow}건 더보기</span>}
                </span>
              </button>
            )
          })}
        </div>
      </Card>

      <p className="text-xs text-slate-400">
        날짜를 누르면 그날 일정을 등록합니다. 근무 상태(근무중·휴가 등)는 상단의 내 상태에서 변경하세요.
      </p>
    </div>
  )
}
