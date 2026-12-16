import { useEffect, useMemo, useState } from 'react'
import { companyLabel } from '@/lib/company'
import { Link } from 'react-router-dom'
import { toast } from 'sonner'
import clsx from 'clsx'
import { inquiryApi } from '@/api/inquiryApi'
import { INQUIRY_STATUS_LABEL, type Inquiry, type InquiryStatus } from '@/types/inquiry'
import { usePagination } from '@/hooks/usePagination'
import { usePermission } from '@/lib/permissions'
import { getErrorMessage } from '@/lib/errorMessage'
import { PageHeader } from '@/components/common/PageHeader'
import { Table, type Column } from '@/components/common/Table'
import { Button } from '@/components/common/Button'
import { StatusBadge } from '@/components/common/StatusBadge'
import { Pagination } from '@/components/common/Pagination'
import { Spinner } from '@/components/common/Spinner'
import { formatDate } from '@/lib/date'

const STATUS_FILTERS: (InquiryStatus | 'ALL')[] = ['ALL', 'PENDING', 'ANSWERED', 'CLOSED']

export function InquiryListPage() {
  const { page, size, hasNext, applyResultLength, nextPage, prevPage, reset } = usePagination(10)
  // 운영관리자는 전체 회사의 문의를 보고 답변함
  const isAdmin = usePermission('answerInquiry')
  const [status, setStatus] = useState<InquiryStatus | 'ALL'>('ALL')
  const [inquiries, setInquiries] = useState<Inquiry[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    function load() {
      setLoading(true)
      inquiryApi
        .list({ page, size, status: status === 'ALL' ? undefined : status })
        .then((data) => {
          setInquiries(data)
          applyResultLength(data.length)
        })
        .catch((error) => toast.error(getErrorMessage(error)))
        .finally(() => setLoading(false))
    }
    load()
  }, [page, size, status, applyResultLength])

  const columns = useMemo<Column<Inquiry>[]>(
    () => [
      {
        key: 'title',
        header: '제목',
        render: (i) => (
          <Link to={`/inquiries/${i.inquiryNo}`} className="font-medium text-slate-900 hover:underline">
            {i.title}
          </Link>
        ),
      },
      { key: 'categoryName', header: '분류', render: (i) => i.categoryName },
      ...(isAdmin ? [{ key: 'companyName', header: '회사', render: (i: Inquiry) => companyLabel(i.companyName) }] : []),
      { key: 'author', header: '작성자', render: (i) => i.author },
      { key: 'status', header: '상태', render: (i) => <StatusBadge status={i.status} /> },
      { key: 'createdAt', header: '작성일', render: (i) => formatDate(i.createdAt) },
    ],
    [isAdmin],
  )

  return (
    <div>
      <PageHeader
        title="문의"
        description={isAdmin ? '전체 회사의 문의를 확인하고 답변합니다.' : '우리 회사에서 등록한 문의입니다.'}
        action={
          <Link to="/inquiries/new">
            <Button size="sm">문의하기</Button>
          </Link>
        }
      />
      <div className="mb-3 flex gap-1">
        {STATUS_FILTERS.map((value) => (
          <button
            key={value}
            onClick={() => {
              setStatus(value)
              reset()
            }}
            className={clsx(
              'rounded-full px-3 py-1 text-xs font-medium',
              status === value ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200',
            )}
          >
            {value === 'ALL' ? '전체' : INQUIRY_STATUS_LABEL[value]}
          </button>
        ))}
      </div>
      {loading ? (
        <Spinner />
      ) : (
        <>
          <Table
            columns={columns}
            rows={inquiries}
            rowKey={(i) => i.inquiryNo}
            emptyMessage="등록된 문의가 없습니다."
          />
          <Pagination page={page} hasNext={hasNext} onPrev={prevPage} onNext={nextPage} />
        </>
      )}
    </div>
  )
}
