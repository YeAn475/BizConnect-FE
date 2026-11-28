import { type FormEvent, useEffect, useState } from 'react'
import { companyLabel } from '@/lib/company'
import { useNavigate, useParams } from 'react-router-dom'
import { toast } from 'sonner'
import { inquiryApi } from '@/api/inquiryApi'
import type { Inquiry } from '@/types/inquiry'
import { usePermission } from '@/lib/permissions'
import { getErrorMessage } from '@/lib/errorMessage'
import { PageHeader } from '@/components/common/PageHeader'
import { Card } from '@/components/common/Card'
import { Button } from '@/components/common/Button'
import { Textarea } from '@/components/common/Input'
import { StatusBadge } from '@/components/common/StatusBadge'
import { ConfirmDialog } from '@/components/common/ConfirmDialog'
import { Spinner } from '@/components/common/Spinner'
import { formatDateTime } from '@/lib/date'

type ConfirmAction = 'delete' | 'close' | null

export function InquiryDetailPage() {
  const { inquiryNo } = useParams<{ inquiryNo: string }>()
  const navigate = useNavigate()
  const isAdmin = usePermission('answerInquiry')
  const [inquiry, setInquiry] = useState<Inquiry | null>(null)
  const [loading, setLoading] = useState(true)
  const [confirm, setConfirm] = useState<ConfirmAction>(null)
  const [busy, setBusy] = useState(false)
  const [answerDraft, setAnswerDraft] = useState('')
  const [editingAnswer, setEditingAnswer] = useState(false)

  useEffect(() => {
    if (!inquiryNo) return
    setLoading(true)
    inquiryApi
      .get(Number(inquiryNo))
      .then((i) => {
        setInquiry(i)
        setAnswerDraft(i.answer ?? '')
      })
      .catch((error) => toast.error(getErrorMessage(error)))
      .finally(() => setLoading(false))
  }, [inquiryNo])

  async function handleConfirm() {
    if (!inquiry || !confirm) return
    setBusy(true)
    try {
      if (confirm === 'delete') {
        await inquiryApi.remove(inquiry.inquiryNo)
        toast.success('문의가 삭제되었습니다.')
        navigate('/inquiries', { replace: true })
        return
      }
      setInquiry(await inquiryApi.close(inquiry.inquiryNo))
      toast.success('문의가 종료되었습니다.')
      setConfirm(null)
    } catch (error) {
      toast.error(getErrorMessage(error))
    } finally {
      setBusy(false)
    }
  }

  async function handleAnswer(e: FormEvent) {
    e.preventDefault()
    if (!inquiry) return
    setBusy(true)
    try {
      const updated = await inquiryApi.answer(inquiry.inquiryNo, answerDraft)
      setInquiry(updated)
      setEditingAnswer(false)
      toast.success('답변이 등록되었습니다. 작성자에게 알림이 전송됩니다.')
    } catch (error) {
      toast.error(getErrorMessage(error))
    } finally {
      setBusy(false)
    }
  }

  if (loading) return <Spinner />
  if (!inquiry) return <p className="text-sm text-slate-400">존재하지 않는 문의입니다.</p>

  // 백엔드와 같은 규칙: 삭제 = 작성자 + 답변 대기 / 종료 = 작성자 또는 운영관리자, 종료 전
  const canDelete = inquiry.isMine && inquiry.status === 'PENDING'
  const canClose = (inquiry.isMine || isAdmin) && inquiry.status !== 'CLOSED'
  const showAnswerForm = isAdmin && inquiry.status !== 'CLOSED' && (!inquiry.answer || editingAnswer)

  return (
    <div className="mx-auto max-w-2xl">
      <PageHeader
        title={inquiry.title}
        description={`${inquiry.categoryName} · ${companyLabel(inquiry.companyName)} ${inquiry.author} · ${formatDateTime(inquiry.createdAt)}`}
        action={<StatusBadge status={inquiry.status} />}
      />
      <Card className="mb-4">
        <p className="whitespace-pre-wrap text-sm text-slate-700">{inquiry.content}</p>
        {(canDelete || canClose) && (
          <div className="mt-6 flex gap-2">
            {canClose && (
              <Button variant="secondary" size="sm" onClick={() => setConfirm('close')}>
                문의 종료
              </Button>
            )}
            {canDelete && (
              <Button variant="danger" size="sm" onClick={() => setConfirm('delete')}>
                삭제
              </Button>
            )}
          </div>
        )}
      </Card>

      <Card>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-slate-900">답변</h2>
          {inquiry.answer && (
            <span className="text-xs text-slate-400">
              {inquiry.answeredBy} · {formatDateTime(inquiry.answeredAt)}
            </span>
          )}
        </div>

        {showAnswerForm ? (
          <form onSubmit={handleAnswer} className="flex flex-col gap-3">
            <Textarea
              value={answerDraft}
              onChange={(e) => setAnswerDraft(e.target.value)}
              rows={6}
              placeholder="답변을 입력하세요. 등록하면 작성자에게 알림이 갑니다."
              required
            />
            <div className="flex gap-2">
              <Button type="submit" size="sm" loading={busy}>
                {inquiry.answer ? '답변 수정' : '답변 등록'}
              </Button>
              {editingAnswer && (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setEditingAnswer(false)
                    setAnswerDraft(inquiry.answer ?? '')
                  }}
                >
                  취소
                </Button>
              )}
            </div>
          </form>
        ) : inquiry.answer ? (
          <>
            <p className="whitespace-pre-wrap text-sm text-slate-700">{inquiry.answer}</p>
            {isAdmin && inquiry.status !== 'CLOSED' && (
              <Button variant="ghost" size="sm" className="mt-3" onClick={() => setEditingAnswer(true)}>
                답변 수정
              </Button>
            )}
          </>
        ) : (
          <p className="text-sm text-slate-400">
            {inquiry.status === 'CLOSED' ? '답변 없이 종료된 문의입니다.' : '아직 답변이 등록되지 않았습니다.'}
          </p>
        )}
      </Card>

      <ConfirmDialog
        open={confirm !== null}
        title={confirm === 'delete' ? '문의를 삭제하시겠습니까?' : '문의를 종료하시겠습니까?'}
        description={confirm === 'close' ? '종료된 문의에는 더 이상 답변할 수 없습니다.' : undefined}
        confirmLabel={confirm === 'delete' ? '삭제' : '종료'}
        danger={confirm === 'delete'}
        loading={busy}
        onConfirm={handleConfirm}
        onCancel={() => setConfirm(null)}
      />
    </div>
  )
}
