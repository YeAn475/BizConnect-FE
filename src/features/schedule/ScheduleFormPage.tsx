import { type FormEvent, useEffect, useState } from 'react'
import { useLocation, useNavigate, useParams } from 'react-router-dom'
import { toast } from 'sonner'
import { scheduleApi } from '@/api/scheduleApi'
import { toDateKey, toDatetimeLocalValue } from '@/lib/date'
import { getErrorMessage } from '@/lib/errorMessage'
import { PageHeader } from '@/components/common/PageHeader'
import { Card } from '@/components/common/Card'
import { Input, Textarea } from '@/components/common/Input'
import { Button } from '@/components/common/Button'
import { Spinner } from '@/components/common/Spinner'

function defaultTime(dateKey: string | undefined, hour: string) {
  return `${dateKey ?? toDateKey(new Date())}T${hour}`
}

export function ScheduleFormPage() {
  const { scheduleNo } = useParams<{ scheduleNo: string }>()
  const isEdit = Boolean(scheduleNo)
  const navigate = useNavigate()
  const location = useLocation()
  const prefillDate = (location.state as { date?: string } | null)?.date

  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const [startedAt, setStartedAt] = useState(defaultTime(prefillDate, '09:00'))
  const [endedAt, setEndedAt] = useState(defaultTime(prefillDate, '18:00'))
  const [loading, setLoading] = useState(isEdit)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (!scheduleNo) return
    scheduleApi
      .get(Number(scheduleNo))
      .then((s) => {
        if (!s.isMine) {
          toast.error('본인이 등록한 일정만 수정할 수 있습니다.')
          navigate(`/schedules/${scheduleNo}`, { replace: true })
          return
        }
        setTitle(s.title)
        setContent(s.content)
        setStartedAt(toDatetimeLocalValue(s.startedAt))
        setEndedAt(toDatetimeLocalValue(s.endedAt))
      })
      .catch((error) => toast.error(getErrorMessage(error)))
      .finally(() => setLoading(false))
  }, [scheduleNo, navigate])

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (endedAt <= startedAt) {
      toast.error('종료 시간은 시작 시간 이후여야 합니다.')
      return
    }
    setSaving(true)
    try {
      const input = { title, content, startedAt, endedAt }
      const saved = isEdit ? await scheduleApi.update(Number(scheduleNo), input) : await scheduleApi.create(input)
      toast.success(isEdit ? '일정이 수정되었습니다.' : '일정이 등록되었습니다.')
      navigate(`/schedules/${saved.scheduleNo}`)
    } catch (error) {
      toast.error(getErrorMessage(error))
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <Spinner />

  return (
    <div className="mx-auto max-w-xl">
      <PageHeader title={isEdit ? '일정 수정' : '일정 등록'} />
      <Card>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <Input label="제목" value={title} onChange={(e) => setTitle(e.target.value)} maxLength={255} required />
          <div className="grid grid-cols-2 gap-4">
            <Input
              type="datetime-local"
              label="시작"
              value={startedAt}
              onChange={(e) => setStartedAt(e.target.value)}
              required
            />
            <Input
              type="datetime-local"
              label="종료"
              value={endedAt}
              onChange={(e) => setEndedAt(e.target.value)}
              required
            />
          </div>
          <Textarea label="내용" value={content} onChange={(e) => setContent(e.target.value)} placeholder="선택 입력" />
          <Button type="submit" loading={saving} className="self-start">
            {isEdit ? '수정 완료' : '등록'}
          </Button>
        </form>
      </Card>
    </div>
  )
}
