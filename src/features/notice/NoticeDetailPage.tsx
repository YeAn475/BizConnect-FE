import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { toast } from 'sonner'
import { noticeApi } from '@/api/noticeApi'
import type { Notice } from '@/types/notice'
import { usePermission } from '@/lib/permissions'
import { getErrorMessage } from '@/lib/errorMessage'
import { PageHeader } from '@/components/common/PageHeader'
import { Card } from '@/components/common/Card'
import { Button } from '@/components/common/Button'
import { ConfirmDialog } from '@/components/common/ConfirmDialog'
import { Spinner } from '@/components/common/Spinner'
import { formatDateTime } from '@/lib/date'

export function NoticeDetailPage() {
  const { noticeNo } = useParams<{ noticeNo: string }>()
  const navigate = useNavigate()
  const canManage = usePermission('manageNotice')
  const [notice, setNotice] = useState<Notice | null>(null)
  const [loading, setLoading] = useState(true)
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [deleting, setDeleting] = useState(false)

  useEffect(() => {
    if (!noticeNo) return
    setLoading(true)
    noticeApi
      .get(Number(noticeNo))
      .then(setNotice)
      .catch((error) => toast.error(getErrorMessage(error)))
      .finally(() => setLoading(false))
  }, [noticeNo])

  async function handleDelete() {
    if (!notice) return
    setDeleting(true)
    try {
      await noticeApi.remove(notice.noticeNo)
      toast.success('공지사항이 삭제되었습니다.')
      navigate('/notices', { replace: true })
    } catch (error) {
      toast.error(getErrorMessage(error))
    } finally {
      setDeleting(false)
    }
  }

  if (loading) return <Spinner />
  if (!notice) return <p className="text-sm text-slate-400">존재하지 않는 공지사항입니다.</p>

  const edited = notice.updatedAt && notice.updatedAt !== notice.createdAt

  return (
    <div className="mx-auto max-w-2xl">
      <PageHeader
        title={notice.title}
        description={`${notice.author} · ${formatDateTime(notice.createdAt)}${edited ? ` (수정 ${formatDateTime(notice.updatedAt)})` : ''} · 조회 ${notice.viewCount}`}
      />
      <Card>
        <p className="whitespace-pre-wrap text-sm text-slate-700">{notice.content}</p>
        {canManage && (
          <div className="mt-6 flex gap-2">
            <Link to={`/notices/${notice.noticeNo}/edit`}>
              <Button variant="secondary" size="sm">
                수정
              </Button>
            </Link>
            <Button variant="danger" size="sm" onClick={() => setConfirmOpen(true)}>
              삭제
            </Button>
          </div>
        )}
      </Card>

      <ConfirmDialog
        open={confirmOpen}
        title="공지사항을 삭제하시겠습니까?"
        confirmLabel="삭제"
        danger
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setConfirmOpen(false)}
      />
    </div>
  )
}
