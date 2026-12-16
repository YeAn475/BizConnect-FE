import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { toast } from 'sonner'
import { cartSupplierApi } from '@/api/cartSupplierApi'
import type { BuyerCompanyListItem } from '@/types/cart'
import { usePagination } from '@/hooks/usePagination'
import { PageHeader } from '@/components/common/PageHeader'
import { Button } from '@/components/common/Button'
import { Table, type Column } from '@/components/common/Table'
import { Pagination } from '@/components/common/Pagination'
import { Spinner } from '@/components/common/Spinner'
import { getErrorMessage } from '@/lib/errorMessage'

export function SupplierAssignmentsListPage() {
  const { page, size, hasNext, applyResultLength, nextPage, prevPage } = usePagination(10)
  const [companies, setCompanies] = useState<BuyerCompanyListItem[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    function load() {
      setLoading(true)
      cartSupplierApi
        .buyerCompanies({ page, size })
        .then((data) => {
          setCompanies(data)
          applyResultLength(data.length)
        })
        .catch((error) => toast.error(getErrorMessage(error)))
        .finally(() => setLoading(false))
    }
    load()
  }, [page, size, applyResultLength])

  const columns: Column<BuyerCompanyListItem>[] = [
    {
      key: 'name',
      header: '거래처',
      render: (r) => (
        <Link to={`/supplier/assignments/${r.buyerCompanyNo}`} className="font-medium text-slate-900 hover:underline">
          {r.buyerCompanyName}
        </Link>
      ),
    },
  ]

  return (
    <div>
      <PageHeader title="거래처별 상품" description="구매사를 고르고, 그 구매사가 주문할 수 있는 상품을 정합니다." />
      {loading ? (
        <Spinner />
      ) : (
        <>
          <Table
            columns={columns}
            rows={companies}
            rowKey={(r) => r.buyerCompanyNo}
            emptyMessage="거래중인 구매사가 없습니다."
            emptyHint="구매사가 보낸 거래 요청을 거래처 메뉴에서 수락하면 여기에 나타납니다."
            emptyAction={
              <Link to="/company/connections">
                <Button size="sm">거래 요청 확인</Button>
              </Link>
            }
          />
          <Pagination page={page} hasNext={hasNext} onPrev={prevPage} onNext={nextPage} />
        </>
      )}
    </div>
  )
}
