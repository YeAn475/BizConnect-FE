import { useEffect, useState } from 'react'
import { toast } from 'sonner'
import { companyMemberApi } from '@/api/companyMemberApi'
import type { CompanyMember } from '@/types/companyMember'
import { useAuthStore } from '@/stores/useAuthStore'
import { usePermission } from '@/lib/permissions'
import { getErrorMessage } from '@/lib/errorMessage'
import { Card } from '@/components/common/Card'
import { Button } from '@/components/common/Button'
import { Modal } from '@/components/common/Modal'
import { ConfirmDialog } from '@/components/common/ConfirmDialog'
import { Spinner } from '@/components/common/Spinner'
import { UserStatusBadge } from '@/components/common/UserStatusBadge'

const PLATFORM_ADMIN_ROLES = [3, 4]

/** 우리 회사 구성원 + (관리자) 비밀번호 초기화 */
export function CompanyMembersCard() {
  const me = useAuthStore((s) => s.user)
  const canManage = usePermission('manageCompany')
  const [members, setMembers] = useState<CompanyMember[]>([])
  const [loading, setLoading] = useState(true)
  const [resetTarget, setResetTarget] = useState<CompanyMember | null>(null)
  const [resetting, setResetting] = useState(false)
  const [tempPassword, setTempPassword] = useState<{ name: string; password: string } | null>(null)

  useEffect(() => {
    companyMemberApi
      .members()
      .then(setMembers)
      .catch((error) => toast.error(getErrorMessage(error)))
      .finally(() => setLoading(false))
  }, [])

  // 서버와 같은 규칙: 본인 제외, 회사관리자는 운영·개발관리자 초기화 불가
  function canReset(member: CompanyMember) {
    if (!canManage || !me || member.userNo === me.userNo) return false
    const iAmPlatformAdmin = PLATFORM_ADMIN_ROLES.includes(me.roleNo)
    return iAmPlatformAdmin || !PLATFORM_ADMIN_ROLES.includes(member.roleNo)
  }

  async function handleReset() {
    if (!resetTarget) return
    setResetting(true)
    try {
      const res = await companyMemberApi.resetPassword(resetTarget.userNo)
      setTempPassword({ name: resetTarget.name, password: res.tempPassword })
      setResetTarget(null)
    } catch (error) {
      toast.error(getErrorMessage(error))
    } finally {
      setResetting(false)
    }
  }

  async function copyPassword() {
    if (!tempPassword) return
    try {
      await navigator.clipboard.writeText(tempPassword.password)
      toast.success('임시 비밀번호를 복사했습니다.')
    } catch {
      toast.error('복사에 실패했습니다. 직접 선택해서 복사해주세요.')
    }
  }

  return (
    <Card className="mb-6">
      <h2 className="mb-1 text-sm font-semibold text-slate-900">
        구성원 {members.length > 0 && `· ${members.length}명`}
      </h2>
      {canManage && (
        <p className="mb-3 text-xs text-slate-400">
          비밀번호를 잊은 구성원은 여기서 임시 비밀번호를 발급해 전달하세요.
        </p>
      )}
      {loading ? (
        <Spinner />
      ) : (
        <ul className="divide-y divide-slate-100">
          {members.map((m) => (
            <li key={m.userNo} className="flex items-center justify-between gap-3 py-2">
              <div className="min-w-0">
                <p className="flex items-center gap-2 text-sm font-medium text-slate-800">
                  {m.name}
                  <UserStatusBadge status={m.userStatus} />
                </p>
                <p className="truncate text-xs text-slate-400">
                  {m.email} · {m.positionName ?? '-'} · {m.roleName}
                </p>
              </div>
              {canReset(m) && (
                <Button variant="ghost" size="sm" onClick={() => setResetTarget(m)}>
                  비밀번호 초기화
                </Button>
              )}
            </li>
          ))}
        </ul>
      )}

      <ConfirmDialog
        open={resetTarget !== null}
        title={`${resetTarget?.name ?? ''}님의 비밀번호를 초기화할까요?`}
        description="임시 비밀번호가 발급되고, 해당 사용자는 다시 로그인해야 합니다."
        confirmLabel="초기화"
        danger
        loading={resetting}
        onConfirm={handleReset}
        onCancel={() => setResetTarget(null)}
      />

      <Modal
        open={tempPassword !== null}
        title="임시 비밀번호 발급 완료"
        onClose={() => setTempPassword(null)}
        footer={
          <>
            <Button variant="secondary" size="sm" onClick={copyPassword}>
              복사
            </Button>
            <Button size="sm" onClick={() => setTempPassword(null)}>
              확인
            </Button>
          </>
        }
      >
        <p className="mb-3 text-sm text-slate-600">
          {tempPassword?.name}님에게 아래 임시 비밀번호를 전달하세요. 이 창을 닫으면 다시 확인할 수 없습니다.
        </p>
        <p className="select-all rounded-md bg-slate-100 px-3 py-2 text-center font-mono text-lg tracking-wider text-slate-900">
          {tempPassword?.password}
        </p>
      </Modal>
    </Card>
  )
}
