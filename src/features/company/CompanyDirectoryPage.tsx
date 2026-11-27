import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { toast } from 'sonner'
import { companyApi } from '@/api/companyApi'
import { companyMemberApi } from '@/api/companyMemberApi'
import { connectionApi } from '@/api/connectionApi'
import type { CompanyListItem } from '@/types/company'
import type { CompanyConnection, CompanyJoinRequest } from '@/types/companyMember'
import { useAuthStore } from '@/stores/useAuthStore'
import { usePagination } from '@/hooks/usePagination'
import { usePermission } from '@/lib/permissions'
import { PageHeader } from '@/components/common/PageHeader'
import { Table, type Column } from '@/components/common/Table'
import { Pagination } from '@/components/common/Pagination'
import { Spinner } from '@/components/common/Spinner'
import { Button } from '@/components/common/Button'
import { getErrorMessage } from '@/lib/errorMessage'

export function CompanyDirectoryPage() {
  const { page, size, hasNext, applyResultLength, nextPage, prevPage } = usePagination(10)
  const myCompanyNo = useAuthStore((s) => s.user?.companyNo)
  // 거래 요청은 회사 관리 권한자(2·3·4)만
  const canManageCompany = usePermission('manageCompany')
  const [companies, setCompanies] = useState<CompanyListItem[]>([])
  const [loading, setLoading] = useState(true)
  const [myJoinRequests, setMyJoinRequests] = useState<CompanyJoinRequest[]>([])
  const [sentConnections, setSentConnections] = useState<CompanyConnection[]>([])
  const [busyKey, setBusyKey] = useState<string | null>(null)

  useEffect(() => {
    function load() {
      setLoading(true)
      companyApi
        .list({ page, size })
        .then((data) => {
          setCompanies(data)
          applyResultLength(data.length)
        })
        .catch((error) => toast.error(getErrorMessage(error)))
        .finally(() => setLoading(false))
    }
    load()
  }, [page, size, applyResultLength])

  // 내 가입 요청 / 우리 회사가 보낸 거래 요청 상태 (버튼 표시용)
  const loadRequestStates = useCallback(() => {
    companyMemberApi
      .myJoinRequests()
      .then(setMyJoinRequests)
      .catch(() => undefined)
    if (canManageCompany) {
      connectionApi
        .sent()
        .then(setSentConnections)
        .catch(() => undefined)
    }
  }, [canManageCompany])

  useEffect(loadRequestStates, [loadRequestStates])

  async function handleJoin(company: CompanyListItem) {
    setBusyKey(`join-${company.companyNo}`)
    try {
      await companyMemberApi.requestJoin(company.companyNo)
      toast.success(`${company.companyName}에 가입을 요청했습니다. 회사 관리자의 승인을 기다려주세요.`)
      loadRequestStates()
    } catch (error) {
      toast.error(getErrorMessage(error))
    } finally {
      setBusyKey(null)
    }
  }

  async function handleConnect(company: CompanyListItem) {
    setBusyKey(`connect-${company.companyNo}`)
    try {
      await connectionApi.request(company.companyNo)
      toast.success(`${company.companyName}에 거래를 요청했습니다. 공급사가 수락하면 주문하기에 나타납니다.`)
      loadRequestStates()
    } catch (error) {
      toast.error(getErrorMessage(error))
    } finally {
      setBusyKey(null)
    }
  }

  const columns = useMemo<Column<CompanyListItem>[]>(() => {
    const pendingJoin = new Set(myJoinRequests.filter((r) => r.status === 'PENDING').map((r) => r.companyNo))
    const connectionBySupplier = new Map(sentConnections.map((c) => [c.supplierCompanyNo, c]))

    return [
      { key: 'companyName', header: '회사명', render: (r) => r.companyName },
      { key: 'affiliationName', header: '소속', render: (r) => r.affiliationName },
      { key: 'branchName', header: '지점', render: (r) => r.branchName },
      { key: 'address', header: '주소', render: (r) => r.address },
      { key: 'phoneNumber', header: '전화번호', render: (r) => r.phoneNumber },
      {
        key: 'actions',
        header: '',
        render: (r) => {
          if (r.companyNo === myCompanyNo) return <span className="text-xs text-slate-400">우리 회사</span>
          const connection = connectionBySupplier.get(r.companyNo)
          return (
            <div className="flex justify-end gap-1.5">
              {pendingJoin.has(r.companyNo) ? (
                <span className="text-xs text-slate-400">가입 요청중</span>
              ) : (
                <Button
                  size="sm"
                  variant="ghost"
                  loading={busyKey === `join-${r.companyNo}`}
                  onClick={() => handleJoin(r)}
                >
                  가입 요청
                </Button>
              )}
              {canManageCompany &&
                (connection && connection.status !== 'REJECTED' ? (
                  <span
                    className={
                      connection.status === 'APPROVED'
                        ? 'rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-medium text-emerald-700'
                        : 'rounded-full bg-amber-50 px-2 py-0.5 text-xs font-medium text-amber-700'
                    }
                  >
                    {connection.status === 'APPROVED' ? '거래중' : '거래 요청중'}
                  </span>
                ) : (
                  <Button
                    size="sm"
                    variant="secondary"
                    loading={busyKey === `connect-${r.companyNo}`}
                    onClick={() => handleConnect(r)}
                  >
                    {connection?.status === 'REJECTED' ? '거래 재요청' : '거래 요청'}
                  </Button>
                ))}
            </div>
          )
        },
      },
    ]
    // handleJoin/handleConnect는 렌더마다 새로 만들어지지만 내부 상태만 참조하므로 제외
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [myJoinRequests, sentConnections, myCompanyNo, canManageCompany, busyKey])

  return (
    <div>
      <PageHeader
        title="회사 찾기"
        description="우리 회사를 찾아 가입을 요청하거나, 거래하고 싶은 공급사에 거래를 요청하세요."
        action={
          <Link to="/company/request">
            <Button size="sm">신규 회사 등록 요청</Button>
          </Link>
        }
      />
      {loading ? (
        <Spinner />
      ) : (
        <>
          <Table
            columns={columns}
            rows={companies}
            rowKey={(r) => r.companyNo}
            emptyMessage="등록된 회사가 없습니다."
          />
          <Pagination page={page} hasNext={hasNext} onPrev={prevPage} onNext={nextPage} />
        </>
      )}
    </div>
  )
}
