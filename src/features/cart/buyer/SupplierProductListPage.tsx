import { useEffect, useState } from 'react'
import { ImagePlaceholder } from '@/components/common/ImagePlaceholder'
import { Link, useParams } from 'react-router-dom'
import { toast } from 'sonner'
import { cartBuyerApi } from '@/api/cartBuyerApi'
import type { ProductListItem } from '@/types/product'
import { usePagination } from '@/hooks/usePagination'
import { PageHeader } from '@/components/common/PageHeader'
import { Pagination } from '@/components/common/Pagination'
import { Spinner } from '@/components/common/Spinner'
import { EmptyState } from '@/components/common/EmptyState'
import { getErrorMessage } from '@/lib/errorMessage'

export function SupplierProductListPage() {
  const { supplierCompanyNo } = useParams<{ supplierCompanyNo: string }>()
  const { page, size, hasNext, applyResultLength, nextPage, prevPage } = usePagination(12)
  const [products, setProducts] = useState<ProductListItem[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!supplierCompanyNo) return
    function load() {
      setLoading(true)
      cartBuyerApi
        .products(Number(supplierCompanyNo), { page, size })
        .then((data) => {
          setProducts(data)
          applyResultLength(data.length)
        })
        .catch((error) => toast.error(getErrorMessage(error)))
        .finally(() => setLoading(false))
    }
    load()
  }, [supplierCompanyNo, page, size, applyResultLength])

  return (
    <div>
      <PageHeader title="공급사 상품 목록" description="주문은 '내 주문 > 새 주문'에서 진행할 수 있습니다." />
      {loading ? (
        <Spinner />
      ) : products.length === 0 ? (
        <EmptyState title="배정된 상품이 없습니다." />
      ) : (
        <>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {products.map((p) => (
              <Link
                key={p.productNo}
                to={`/buyer/suppliers/${supplierCompanyNo}/${p.productNo}`}
                className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-card transition-all duration-200 hover:-translate-y-0.5 hover:border-brand-200 hover:shadow-card-hover"
              >
                <div className="flex aspect-[4/3] items-center justify-center bg-gradient-to-br from-slate-50 to-slate-100">
                  {p.imageUrl ? (
                    <img src={p.imageUrl} alt={p.name} className="h-full w-full object-cover" />
                  ) : (
                    <ImagePlaceholder />
                  )}
                </div>
                <p className="truncate px-4 py-3.5 text-sm font-semibold text-slate-800">{p.name}</p>
              </Link>
            ))}
          </div>
          <Pagination page={page} hasNext={hasNext} onPrev={prevPage} onNext={nextPage} />
        </>
      )}
    </div>
  )
}
