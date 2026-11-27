import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { toast } from 'sonner'
import { noticeApi } from '@/api/noticeApi'
import type { Notice } from '@/types/notice'
import { usePagination } from '@/hooks/usePagination'
import { usePermission } from '@/lib/permissions'
import { getErrorMessage } from '@/lib/errorMessage'
import { PageHeader } from '@/components/common/PageHeader'
import { Table, type Column } from '@/components/common/Table'
import { Button } from '@/components/common/Button'
import { Pagination } from '@/components/common/Pagination'
import { Spinner } from '@/components/common/Spinner'
import { formatDate } from '@/lib/date'

const columns: Column<Notice>[] = [
  {
    key: 'title',
    header: '제목',
    render: (n) => (
      <Link to={`/notices/${n.noticeNo}`} className="font-medium text-slate-900 hover:underline">
        {n.title}
      </Link>
    ),
  },
  { key: 'author', header: '작성자', render: (n) => n.author },
  { key: 'viewCount', header: '조회수', render: (n) => n.viewCount },
  { key: 'createdAt', header: '작성일', render: (n) => formatDate(n.createdAt) },
]

export function NoticeListPage() {
  const { page, size, hasNext, applyResultLength, nextPage, prevPage } = usePagination(10)
  const canManage = usePermission('manageNotice')
  const [notices, setNotices] = useState<Notice[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    function load() {
      setLoading(true)
      noticeApi
        .list({ page, size })
        .then((data) => {
          setNotices(data)
          applyResultLength(data.length)
        })
        .catch((error) => toast.error(getErrorMessage(error)))
        .finally(() => setLoading(false))
    }
    load()
  }, [page, size, applyResultLength])

  return (
    <div>
      <PageHeader
        title="공지사항"
        action={
          canManage && (
            <Link to="/notices/new">
              <Button size="sm">공지 작성</Button>
            </Link>
          )
        }
      />
      {loading ? (
        <Spinner />
      ) : (
        <>
          <Table
            columns={columns}
            rows={notices}
            rowKey={(n) => n.noticeNo}
            emptyMessage="등록된 공지사항이 없습니다."
          />
          <Pagination page={page} hasNext={hasNext} onPrev={prevPage} onNext={nextPage} />
        </>
      )}
    </div>
  )
}
