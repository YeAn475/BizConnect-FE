import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { toast } from 'sonner'
import { alarmApi } from '@/api/alarmApi'
import { companyAlarmApi } from '@/api/companyAlarmApi'
import { friendApi } from '@/api/friendApi'
import { companyMemberApi } from '@/api/companyMemberApi'
import { useUnreadStore } from '@/stores/useUnreadStore'
import { formatDateTime } from '@/lib/date'
import clsx from 'clsx'
import type { AlarmListItem } from '@/types/alarm'
import { usePagination } from '@/hooks/usePagination'
import { PageHeader } from '@/components/common/PageHeader'
import { Card } from '@/components/common/Card'
import { Button } from '@/components/common/Button'
import { usePermission } from '@/lib/permissions'
import { Pagination } from '@/components/common/Pagination'
import { Spinner } from '@/components/common/Spinner'
import { EmptyState } from '@/components/common/EmptyState'
import { getErrorMessage } from '@/lib/errorMessage'

// 기존에는 제목/내용에 "회사/가입/등록" 키워드가 있으면 회사 요청으로 추정했는데,
// "발주 등록" 같은 알림에도 승인 버튼이 떠서 백엔드가 내려주는 alarmType으로 판단하도록 변경.
// 처리(또는 읽음)한 알림에는 버튼을 숨긴다.
function isPendingCompanyRequest(alarm: AlarmListItem) {
  return alarm.alarmType === 'COMPANY_REGISTER_REQUEST' && !alarm.isRead
}

function isPendingJoinRequest(alarm: AlarmListItem) {
  return alarm.alarmType === 'COMPANY_JOIN_REQUEST' && alarm.referenceNo != null && !alarm.isRead
}

function isPendingFriendRequest(alarm: AlarmListItem) {
  return alarm.alarmType === 'FRIEND_REQUEST' && alarm.referenceNo != null && !alarm.isRead
}

export function AlarmListPage() {
  const { page, size, hasNext, applyResultLength, nextPage, prevPage } = usePagination(10)
  const [alarms, setAlarms] = useState<AlarmListItem[]>([])
  // 승인/거절 권한이 없으면 버튼 자체를 숨김
  const canApprove = usePermission('approveCompanyRequest')
  // 회사 가입 요청 승인/거절: 회사 관리 권한자
  const canManageCompany = usePermission('manageCompany')
  const [loading, setLoading] = useState(true)
  const [busyAlarmNo, setBusyAlarmNo] = useState<number | null>(null)

  function load() {
    setLoading(true)
    alarmApi
      .list({ page, size })
      .then((data) => {
        setAlarms(data)
        applyResultLength(data.length)
      })
      .catch((error) => toast.error(getErrorMessage(error)))
      .finally(() => setLoading(false))
  }

  useEffect(load, [page, size, applyResultLength])

  // 목록 갱신 + 상단/사이드바 배지 갱신
  function reload() {
    load()
    useUnreadStore.getState().refresh()
  }

  // 요청을 처리한 알림은 읽음 처리해서 버튼이 다시 뜨지 않게 한다
  async function markReadQuietly(alarmNo: number) {
    try {
      await alarmApi.markRead(alarmNo)
    } catch {
      // 처리 자체는 성공했으므로 무시
    }
  }

  async function handleJoinResponse(alarm: AlarmListItem, approve: boolean) {
    if (alarm.referenceNo == null) return
    setBusyAlarmNo(alarm.alarmNo)
    try {
      if (approve) await companyMemberApi.approveJoin(alarm.referenceNo)
      else await companyMemberApi.rejectJoin(alarm.referenceNo)
      toast.success(approve ? '가입을 승인했습니다.' : '가입 요청을 거절했습니다.')
      await markReadQuietly(alarm.alarmNo)
      reload()
    } catch (error) {
      toast.error(getErrorMessage(error))
    } finally {
      setBusyAlarmNo(null)
    }
  }

  async function handleFriendResponse(alarm: AlarmListItem, status: 'ACCEPTED' | 'REJECTED') {
    if (alarm.referenceNo == null) return
    setBusyAlarmNo(alarm.alarmNo)
    try {
      const res = await friendApi.respondToRequest(alarm.referenceNo, status)
      toast.success(res.message || (status === 'ACCEPTED' ? '친구 요청을 수락했습니다.' : '친구 요청을 거절했습니다.'))
      await markReadQuietly(alarm.alarmNo)
      reload()
    } catch (error) {
      toast.error(getErrorMessage(error))
    } finally {
      setBusyAlarmNo(null)
    }
  }

  async function handleRead(alarmNo: number) {
    try {
      await alarmApi.markRead(alarmNo)
      reload()
    } catch (error) {
      toast.error(getErrorMessage(error))
    }
  }

  async function handleDelete(alarmNo: number) {
    try {
      await alarmApi.remove(alarmNo)
      toast.success('알림이 삭제되었습니다.')
      reload()
    } catch (error) {
      toast.error(getErrorMessage(error))
    }
  }

  async function handleApprove(alarmNo: number) {
    setBusyAlarmNo(alarmNo)
    try {
      const res = await companyAlarmApi.approve(alarmNo)
      toast.success(res.message || '요청을 승인했습니다.')
      await markReadQuietly(alarmNo)
      reload()
    } catch (error) {
      toast.error(getErrorMessage(error))
    } finally {
      setBusyAlarmNo(null)
    }
  }

  async function handleReject(alarmNo: number) {
    setBusyAlarmNo(alarmNo)
    try {
      // Backend always returns a null body for reject (known bug) — a non-throwing
      // resolution is treated as success.
      await companyAlarmApi.reject(alarmNo, '거절되었습니다.')
      toast.success('요청을 거절했습니다.')
      await markReadQuietly(alarmNo)
      reload()
    } catch (error) {
      toast.error(getErrorMessage(error))
    } finally {
      setBusyAlarmNo(null)
    }
  }

  return (
    <div className="mx-auto max-w-2xl">
      <PageHeader title="알림" description="요청 알림은 여기서 바로 수락·승인할 수 있어요. 처리하면 자동으로 읽음 처리됩니다." />
      {loading ? (
        <Spinner />
      ) : alarms.length === 0 ? (
        <EmptyState title="새 알림이 없습니다." description="친구 요청, 주문, 거래 요청 등이 오면 여기에 표시돼요." />
      ) : (
        <>
          <div className="flex flex-col gap-3">
            {alarms.map((alarm) => (
              <Card
                key={alarm.alarmNo}
                className={clsx('flex items-start justify-between gap-4', alarm.isRead && 'opacity-60')}
              >
                <div>
                  <p className="flex items-center gap-2 font-medium text-slate-900">
                    {!alarm.isRead && (
                      <span className="h-2 w-2 shrink-0 rounded-full bg-red-500" aria-label="안 읽음" />
                    )}
                    {alarm.title}
                  </p>
                  <p className="mt-1 whitespace-pre-wrap text-sm text-slate-500">{alarm.content}</p>
                  {alarm.createdAt && <p className="mt-1 text-xs text-slate-400">{formatDateTime(alarm.createdAt)}</p>}
                </div>
                <div className="flex shrink-0 flex-col items-end gap-2">
                  {(alarm.alarmType === 'INQUIRY_CREATED' || alarm.alarmType === 'INQUIRY_ANSWERED') &&
                    alarm.referenceNo != null && (
                      <Link
                        to={`/inquiries/${alarm.referenceNo}`}
                        onClick={() =>
                          !alarm.isRead &&
                          markReadQuietly(alarm.alarmNo).then(() => useUnreadStore.getState().refresh())
                        }
                      >
                        <Button size="sm" variant="secondary">
                          문의 보기
                        </Button>
                      </Link>
                    )}
                  {alarm.alarmType === 'COMPANY_CONNECT_REQUEST' && canManageCompany && (
                    <Link to="/company/connections" onClick={() => !alarm.isRead && markReadQuietly(alarm.alarmNo)}>
                      <Button size="sm" variant="secondary">
                        거래 요청 확인
                      </Button>
                    </Link>
                  )}
                  {canManageCompany && isPendingJoinRequest(alarm) && (
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        loading={busyAlarmNo === alarm.alarmNo}
                        onClick={() => handleJoinResponse(alarm, true)}
                      >
                        가입 승인
                      </Button>
                      <Button
                        size="sm"
                        variant="secondary"
                        loading={busyAlarmNo === alarm.alarmNo}
                        onClick={() => handleJoinResponse(alarm, false)}
                      >
                        거절
                      </Button>
                    </div>
                  )}
                  {isPendingFriendRequest(alarm) && (
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        loading={busyAlarmNo === alarm.alarmNo}
                        onClick={() => handleFriendResponse(alarm, 'ACCEPTED')}
                      >
                        수락
                      </Button>
                      <Button
                        size="sm"
                        variant="secondary"
                        loading={busyAlarmNo === alarm.alarmNo}
                        onClick={() => handleFriendResponse(alarm, 'REJECTED')}
                      >
                        거절
                      </Button>
                    </div>
                  )}
                  {canApprove && isPendingCompanyRequest(alarm) && (
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        loading={busyAlarmNo === alarm.alarmNo}
                        onClick={() => handleApprove(alarm.alarmNo)}
                      >
                        승인
                      </Button>
                      <Button
                        size="sm"
                        variant="danger"
                        loading={busyAlarmNo === alarm.alarmNo}
                        onClick={() => handleReject(alarm.alarmNo)}
                      >
                        거절
                      </Button>
                    </div>
                  )}
                  <div className="flex gap-2">
                    {!alarm.isRead && (
                      <Button variant="ghost" size="sm" onClick={() => handleRead(alarm.alarmNo)}>
                        읽음
                      </Button>
                    )}
                    <Button variant="ghost" size="sm" onClick={() => handleDelete(alarm.alarmNo)}>
                      삭제
                    </Button>
                  </div>
                </div>
              </Card>
            ))}
          </div>
          <Pagination page={page} hasNext={hasNext} onPrev={prevPage} onNext={nextPage} />
        </>
      )}
    </div>
  )
}
