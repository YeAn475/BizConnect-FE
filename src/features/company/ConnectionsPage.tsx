import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { toast } from 'sonner'
import { connectionApi } from '@/api/connectionApi'
import { APPROVAL_STATUS_LABEL, type CompanyConnection } from '@/types/companyMember'
import { getErrorMessage } from '@/lib/errorMessage'
import { formatDate } from '@/lib/date'
import { PageHeader } from '@/components/common/PageHeader'
import { Card } from '@/components/common/Card'
import { Button } from '@/components/common/Button'
import { Spinner } from '@/components/common/Spinner'

const STATUS_STYLE: Record<CompanyConnection['status'], string> = {
  PENDING: 'bg-amber-50 text-amber-700',
  APPROVED: 'bg-emerald-50 text-emerald-700',
  REJECTED: 'bg-slate-100 text-slate-500',
}

function StatusPill({ status }: { status: CompanyConnection['status'] }) {
  return (
    <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${STATUS_STYLE[status]}`}>
      {status === 'APPROVED' ? '거래중' : APPROVAL_STATUS_LABEL[status]}
    </span>
  )
}

/**
 * 거래처 관리 (회사 관리 권한자)
 * - 받은 요청: 우리 회사가 공급사 → 구매사의 요청을 수락하면 상품 배정 가능
 * - 보낸 요청: 우리 회사가 구매사 → 수락되면 주문하기에 표시
 */
export function ConnectionsPage() {
  const [received, setReceived] = useState<CompanyConnection[]>([])
  const [sent, setSent] = useState<CompanyConnection[]>([])
  const [loading, setLoading] = useState(true)
  const [busyNo, setBusyNo] = useState<number | null>(null)

  const load = useCallback(() => {
    Promise.all([connectionApi.received(), connectionApi.sent()])
      .then(([r, s]) => {
        setReceived(r)
        setSent(s)
      })
      .catch((error) => toast.error(getErrorMessage(error)))
      .finally(() => setLoading(false))
  }, [])

  useEffect(load, [load])

  async function run(connectionNo: number, action: () => Promise<unknown>, message: string) {
    setBusyNo(connectionNo)
    try {
      await action()
      toast.success(message)
      load()
    } catch (error) {
      toast.error(getErrorMessage(error))
    } finally {
      setBusyNo(null)
    }
  }

  if (loading) return <Spinner />

  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader
        title="거래처"
        description="받은 거래 요청을 수락하면 그 구매사에 상품을 보여줄 수 있어요. 보낸 요청의 진행 상태도 여기서 확인합니다."
        action={
          <Link to="/company/directory">
            <Button size="sm" variant="secondary">
              공급사에 거래 요청하기
            </Button>
          </Link>
        }
      />

      <Card className="mb-6">
        <h2 className="mb-1 text-sm font-semibold text-slate-900">받은 요청 · 거래 중인 구매사</h2>
        <p className="mb-3 text-xs text-slate-400">우리 회사가 공급사인 거래 관계입니다.</p>
        {received.length === 0 ? (
          <p className="text-sm text-slate-400">받은 거래 요청이 없습니다.</p>
        ) : (
          <ul className="divide-y divide-slate-100">
            {received.map((c) => (
              <li key={c.connectionNo} className="flex items-center justify-between gap-3 py-2">
                <div className="min-w-0">
                  <p className="flex items-center gap-2 text-sm font-medium text-slate-800">
                    {c.buyerCompanyName}
                    <StatusPill status={c.status} />
                  </p>
                  <p className="text-xs text-slate-400">
                    {c.requestedByName ? `${c.requestedByName} 요청 · ` : ''}
                    {formatDate(c.updatedAt)}
                  </p>
                </div>
                {c.status === 'PENDING' && (
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      loading={busyNo === c.connectionNo}
                      onClick={() =>
                        run(
                          c.connectionNo,
                          () => connectionApi.approve(c.connectionNo),
                          `${c.buyerCompanyName}과(와) 거래를 시작합니다.`,
                        )
                      }
                    >
                      수락
                    </Button>
                    <Button
                      size="sm"
                      variant="secondary"
                      loading={busyNo === c.connectionNo}
                      onClick={() =>
                        run(c.connectionNo, () => connectionApi.reject(c.connectionNo), '거래 요청을 거절했습니다.')
                      }
                    >
                      거절
                    </Button>
                  </div>
                )}
              </li>
            ))}
          </ul>
        )}
      </Card>

      <Card>
        <h2 className="mb-1 text-sm font-semibold text-slate-900">보낸 요청 · 거래 중인 공급사</h2>
        <p className="mb-3 text-xs text-slate-400">우리 회사가 구매사인 거래 관계입니다.</p>
        {sent.length === 0 ? (
          <p className="text-sm text-slate-400">
            보낸 거래 요청이 없습니다. 회사 찾기에서 공급사에 거래를 요청하세요.
          </p>
        ) : (
          <ul className="divide-y divide-slate-100">
            {sent.map((c) => (
              <li key={c.connectionNo} className="flex items-center justify-between gap-3 py-2">
                <div className="min-w-0">
                  <p className="flex items-center gap-2 text-sm font-medium text-slate-800">
                    {c.supplierCompanyName}
                    <StatusPill status={c.status} />
                  </p>
                  <p className="text-xs text-slate-400">{formatDate(c.updatedAt)}</p>
                </div>
                {c.status === 'PENDING' && (
                  <Button
                    size="sm"
                    variant="ghost"
                    loading={busyNo === c.connectionNo}
                    onClick={() =>
                      run(c.connectionNo, () => connectionApi.cancel(c.connectionNo), '거래 요청을 취소했습니다.')
                    }
                  >
                    요청 취소
                  </Button>
                )}
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  )
}
