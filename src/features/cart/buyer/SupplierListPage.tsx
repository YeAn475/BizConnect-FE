import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { toast } from 'sonner'
import { cartBuyerApi } from '@/api/cartBuyerApi'
import type { SupplierListItem } from '@/types/cart'
import { usePagination } from '@/hooks/usePagination'
import { PageHeader } from '@/components/common/PageHeader'
import { Button } from '@/components/common/Button'
import { Table, type Column } from '@/components/common/Table'
import { Pagination } from '@/components/common/Pagination'
import { Spinner } from '@/components/common/Spinner'
import { getErrorMessage } from '@/lib/errorMessage'

export function SupplierListPage() {
  const { page, size, hasNext, applyResultLength, nextPage, prevPage } = usePagination(10)
  const [suppliers, setSuppliers] = useState<SupplierListItem[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function load() {
      setLoading(true)
      try {
        const data = await cartBuyerApi.suppliers({ page, size })
        setSuppliers(data)
        applyResultLength(data.length)
      } catch (error) {
        toast.error(getErrorMessage(error))
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [page, size, applyResultLength])

  const columns: Column<SupplierListItem>[] = [
    {
      key: 'name',
      header: '공급사',
      render: (r) => (
        <Link to={`/buyer/suppliers/${r.supplierCompanyNo}`} className="font-medium text-slate-900 hover:underline">
          {r.supplierCompanyName}
        </Link>
      ),
    },
  ]

  return (
    <div>
      <PageHeader
        title="주문하기"
        description="거래중인 공급사를 고르면 주문할 수 있는 상품이 보입니다."
        action={
          <Link to="/buyer/orders/new">
            <Button size="sm">바로 주문서 쓰기</Button>
          </Link>
        }
      />
      {loading ? (
        <Spinner />
      ) : (
        <>
          <Table
            columns={columns}
            rows={suppliers}
            rowKey={(r) => r.supplierCompanyNo}
            emptyMessage="거래중인 공급사가 없습니다."
            emptyHint="공급사에 거래를 요청하고, 공급사가 수락하면 여기에 나타납니다. (거래 요청은 회사 관리자가 할 수 있어요)"
            emptyAction={
              <Link to="/company/directory">
                <Button size="sm">공급사 찾기</Button>
              </Link>
            }
          />
          <Pagination page={page} hasNext={hasNext} onPrev={prevPage} onNext={nextPage} />
        </>
      )}
    </div>
  )
}
