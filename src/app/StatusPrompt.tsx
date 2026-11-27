import { useEffect, useState } from 'react'
import { toast } from 'sonner'
import clsx from 'clsx'
import { userApi } from '@/api/userApi'
import { useAuthStore } from '@/stores/useAuthStore'
import { Modal } from '@/components/common/Modal'
import { Button } from '@/components/common/Button'
import type { UserStatusOption } from '@/types/user'
import { userStatusDotClass } from '@/lib/userStatus'
import { getErrorMessage } from '@/lib/errorMessage'
import { STATUS_ASKED_KEY as ASKED_KEY, statusAskedToken as askedToken } from '@/lib/statusPrompt'

const WORKING = '근무중'
const HIDDEN = ['퇴사']

/**
 * 로그인 직후(또는 날짜가 바뀐 뒤 처음 접속했을 때) 근무 상태가 "근무중"이 아니면 출근 여부를 묻는다.
 * 매일 자정에 서버가 모두 "퇴근"으로 바꾸고, refresh 토큰은 로그인 후 최대 1일이라 다음날에는 다시 로그인하게 된다.
 * 프로필을 서버에서 새로 받아온 뒤에만 띄운다(저장된 상태값은 어제 값일 수 있음).
 */
export function StatusPrompt({ profileLoaded }: { profileLoaded: boolean }) {
  const user = useAuthStore((s) => s.user)
  const setUser = useAuthStore((s) => s.setUser)
  const [answeredToken, setAnsweredToken] = useState(() => localStorage.getItem(ASKED_KEY))
  const [options, setOptions] = useState<UserStatusOption[]>([])
  const [saving, setSaving] = useState<number | null>(null)

  const open =
    profileLoaded &&
    user != null &&
    user.userStatus !== WORKING &&
    !HIDDEN.includes(user.userStatus) &&
    answeredToken !== askedToken(user.userNo)

  useEffect(() => {
    if (!open || options.length > 0) return
    userApi
      .statuses()
      .then(setOptions)
      .catch((error) => toast.error(getErrorMessage(error)))
  }, [open, options.length])

  if (!open || !user) return null

  function markAnswered() {
    if (!user) return
    const token = askedToken(user.userNo)
    localStorage.setItem(ASKED_KEY, token)
    setAnsweredToken(token)
  }

  async function handleSelect(option: UserStatusOption) {
    if (!user) return
    setSaving(option.userStatusNo)
    try {
      const updated = await userApi.updateStatus(option.userStatusNo)
      setUser({ ...user, userStatusNo: updated.userStatusNo, userStatus: updated.name })
      toast.success(`근무 상태를 '${updated.name}'(으)로 변경했습니다.`)
      markAnswered()
    } catch (error) {
      toast.error(getErrorMessage(error))
    } finally {
      setSaving(null)
    }
  }

  const choices = options.filter((o) => !HIDDEN.includes(o.name))
  const working = choices.find((o) => o.name === WORKING)
  const others = choices.filter((o) => o.name !== WORKING && o.userStatusNo !== user.userStatusNo)

  return (
    <Modal
      open
      title="오늘 근무 상태를 선택해주세요"
      onClose={markAnswered}
      footer={
        <Button variant="ghost" onClick={markAnswered}>
          나중에
        </Button>
      }
    >
      <p className="text-sm text-slate-600">
        {user.name}님, 지금 상태는{' '}
        <span className="inline-flex items-center gap-1 font-semibold text-slate-900">
          <span className={clsx('h-2 w-2 rounded-full', userStatusDotClass(user.userStatus))} />
          {user.userStatus}
        </span>
        입니다. 출근하셨다면 &lsquo;근무중&rsquo;으로 바꿔주세요.
      </p>
      {choices.length === 0 ? (
        <p className="mt-4 text-sm text-slate-400">불러오는 중...</p>
      ) : (
        <div className="mt-4 flex flex-col gap-2">
          {working && (
            <Button
              className="w-full"
              loading={saving === working.userStatusNo}
              disabled={saving != null}
              onClick={() => handleSelect(working)}
            >
              출근하기 (근무중)
            </Button>
          )}
          {others.length > 0 && (
            <div className="flex gap-2">
              {others.map((o) => (
                <Button
                  key={o.userStatusNo}
                  variant="secondary"
                  className="flex-1"
                  loading={saving === o.userStatusNo}
                  disabled={saving != null}
                  onClick={() => handleSelect(o)}
                >
                  {o.name}
                </Button>
              ))}
            </div>
          )}
          <p className="text-xs text-slate-400">상태는 상단 오른쪽 상태 버튼에서 언제든 바꿀 수 있어요.</p>
        </div>
      )}
    </Modal>
  )
}
