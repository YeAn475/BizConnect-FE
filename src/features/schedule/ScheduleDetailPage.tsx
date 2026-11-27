import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { toast } from 'sonner'
import { scheduleApi } from '@/api/scheduleApi'
import type { Schedule } from '@/types/schedule'
import { usePermission } from '@/lib/permissions'
import { getErrorMessage } from '@/lib/errorMessage'
import { PageHeader } from '@/components/common/PageHeader'
import { Card } from '@/components/common/Card'
import { Button } from '@/components/common/Button'
import { ConfirmDialog } from '@/components/common/ConfirmDialog'
import { Spinner } from '@/components/common/Spinner'
import { formatDateTime } from '@/lib/date'

export function ScheduleDetailPage() {
  const { scheduleNo } = useParams<{ scheduleNo: string }>()
  const navigate = useNavigate()
  const isCompanyAdmin = usePermission('deleteCompanySchedule')
  const [schedule, setSchedule] = useState<Schedule | null>(null)
  const [loading, setLoading] = useState(true)
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [deleting, setDeleting] = useState(false)

  useEffect(() => {
    if (!scheduleNo) return
    setLoading(true)
    scheduleApi
      .get(Number(scheduleNo))
      .then(setSchedule)
      .catch((error) => toast.error(getErrorMessage(error)))
      .finally(() => setLoading(false))
  }, [scheduleNo])

  async function handleDelete() {
    if (!schedule) return
    setDeleting(true)
    try {
      await scheduleApi.remove(schedule.scheduleNo)
      toast.success('일정이 삭제되었습니다.')
      navigate('/schedules', { replace: true })
    } catch (error) {
      toast.error(getErrorMessage(error))
    } finally {
      setDeleting(false)
    }
  }

  if (loading) return <Spinner />
  if (!schedule) return <p className="text-sm text-slate-400">존재하지 않는 일정입니다.</p>

  // 수정: 작성자만 / 삭제: 작성자 또는 회사관리자 (백엔드와 같은 규칙)
  const canDelete = schedule.isMine || isCompanyAdmin

  return (
    <div className="mx-auto max-w-xl">
      <PageHeader title={schedule.title} description={schedule.isMine ? '내 일정' : `${schedule.author}님의 일정`} />
      <Card>
        <dl className="mb-4 grid grid-cols-[5rem_1fr] gap-y-2 text-sm">
          <dt className="text-slate-400">작성자</dt>
          <dd className="text-slate-800">{schedule.author}</dd>
          <dt className="text-slate-400">시작</dt>
          <dd className="text-slate-800">{formatDateTime(schedule.startedAt)}</dd>
          <dt className="text-slate-400">종료</dt>
          <dd className="text-slate-800">{formatDateTime(schedule.endedAt)}</dd>
        </dl>
        {schedule.content ? (
          <p className="whitespace-pre-wrap text-sm text-slate-700">{schedule.content}</p>
        ) : (
          <p className="text-sm text-slate-400">내용 없음</p>
        )}
        {(schedule.isMine || canDelete) && (
          <div className="mt-6 flex gap-2">
            {schedule.isMine && (
              <Link to={`/schedules/${schedule.scheduleNo}/edit`}>
                <Button variant="secondary" size="sm">
                  수정
                </Button>
              </Link>
            )}
            {canDelete && (
              <Button variant="danger" size="sm" onClick={() => setConfirmOpen(true)}>
                삭제
              </Button>
            )}
          </div>
        )}
      </Card>

      <ConfirmDialog
        open={confirmOpen}
        title="일정을 삭제하시겠습니까?"
        confirmLabel="삭제"
        danger
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setConfirmOpen(false)}
      />
    </div>
  )
}
