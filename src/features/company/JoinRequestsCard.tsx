import { useCallback, useEffect, useState } from 'react'
import { toast } from 'sonner'
import { companyMemberApi } from '@/api/companyMemberApi'
import type { CompanyJoinRequest } from '@/types/companyMember'
import { getErrorMessage } from '@/lib/errorMessage'
import { formatDateTime } from '@/lib/date'
import { Card } from '@/components/common/Card'
import { Button } from '@/components/common/Button'

/** 우리 회사로 온 가입 요청 (회사 관리 권한자에게만 렌더링) */
export function JoinRequestsCard() {
  const [requests, setRequests] = useState<CompanyJoinRequest[]>([])
  const [busyNo, setBusyNo] = useState<number | null>(null)

  const load = useCallback(() => {
    companyMemberApi
      .pendingJoinRequests()
      .then(setRequests)
      .catch((error) => toast.error(getErrorMessage(error)))
  }, [])

  useEffect(load, [load])

  async function handle(request: CompanyJoinRequest, approve: boolean) {
    setBusyNo(request.requestNo)
    try {
      if (approve) await companyMemberApi.approveJoin(request.requestNo)
      else await companyMemberApi.rejectJoin(request.requestNo)
      toast.success(approve ? `${request.userName}님의 가입을 승인했습니다.` : '가입 요청을 거절했습니다.')
      load()
    } catch (error) {
      toast.error(getErrorMessage(error))
    } finally {
      setBusyNo(null)
    }
  }

  return (
    <Card className="mb-6">
      <h2 className="mb-3 text-sm font-semibold text-slate-900">
        가입 요청 {requests.length > 0 && `· ${requests.length}건`}
      </h2>
      {requests.length === 0 ? (
        <p className="text-sm text-slate-400">대기 중인 가입 요청이 없습니다.</p>
      ) : (
        <ul className="divide-y divide-slate-100">
          {requests.map((r) => (
            <li key={r.requestNo} className="flex items-center justify-between gap-3 py-2">
              <div className="min-w-0">
                <p className="text-sm font-medium text-slate-800">{r.userName}</p>
                <p className="truncate text-xs text-slate-400">
                  {r.userEmail} · {formatDateTime(r.createdAt)}
                </p>
              </div>
              <div className="flex gap-2">
                <Button size="sm" loading={busyNo === r.requestNo} onClick={() => handle(r, true)}>
                  승인
                </Button>
                <Button size="sm" variant="secondary" loading={busyNo === r.requestNo} onClick={() => handle(r, false)}>
                  거절
                </Button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </Card>
  )
}
