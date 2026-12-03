import { useEffect, useState } from 'react'
import { toast } from 'sonner'
import clsx from 'clsx'
import { ChevronDown } from 'lucide-react'
import { userApi } from '@/api/userApi'
import { useAuthStore } from '@/stores/useAuthStore'
import type { UserStatusOption } from '@/types/user'
import { userStatusDotClass } from '@/lib/userStatus'
import { getErrorMessage } from '@/lib/errorMessage'

/** 상단바: 내 근무 상태 표시/변경 (매일 자정에 서버가 "퇴근"으로 초기화) */
export function MyStatusMenu() {
  const user = useAuthStore((s) => s.user)
  const setUser = useAuthStore((s) => s.setUser)
  const [open, setOpen] = useState(false)
  const [options, setOptions] = useState<UserStatusOption[]>([])
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (!open || options.length > 0) return
    userApi
      .statuses()
      .then(setOptions)
      .catch((error) => toast.error(getErrorMessage(error)))
  }, [open, options.length])

  if (!user) return null

  async function handleSelect(option: UserStatusOption) {
    if (!user) return
    setOpen(false)
    if (option.userStatusNo === user.userStatusNo) return
    setSaving(true)
    try {
      const updated = await userApi.updateStatus(option.userStatusNo)
      setUser({ ...user, userStatusNo: updated.userStatusNo, userStatus: updated.name })
      toast.success(`근무 상태를 '${updated.name}'(으)로 변경했습니다.`)
    } catch (error) {
      toast.error(getErrorMessage(error))
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="relative">
      <button
        onClick={() => setOpen((v) => !v)}
        disabled={saving}
        className="mr-1 flex h-8 items-center gap-1.5 rounded-full bg-white px-3 text-[13px] font-semibold text-slate-700 shadow-xs ring-1 ring-inset ring-slate-200 transition-colors hover:bg-slate-50 disabled:opacity-60"
        aria-haspopup="listbox"
        aria-expanded={open}
      >
        <span className="relative flex h-2 w-2">
          {user.userStatus === '근무중' && (
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60" />
          )}
          <span className={clsx('relative h-2 w-2 rounded-full', userStatusDotClass(user.userStatus))} />
        </span>
        {user.userStatus ?? '상태'}
        <ChevronDown className="h-3 w-3 text-slate-400" strokeWidth={2} />
      </button>
      {open && (
        <>
          <button aria-label="닫기" className="fixed inset-0 z-40 cursor-default" onClick={() => setOpen(false)} />
          <ul
            role="listbox"
            className="absolute right-0 z-50 mt-2 w-40 overflow-hidden rounded-xl border border-slate-200/80 bg-white p-1 shadow-pop animate-pop-in"
          >
            {options.length === 0 ? (
              <li className="px-3 py-1.5 text-xs text-slate-400">불러오는 중...</li>
            ) : (
              options.map((option) => (
                <li key={option.userStatusNo}>
                  <button
                    role="option"
                    aria-selected={option.userStatusNo === user.userStatusNo}
                    onClick={() => handleSelect(option)}
                    className={clsx(
                      'flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm transition-colors hover:bg-slate-50',
                      option.userStatusNo === user.userStatusNo ? 'font-semibold text-slate-900' : 'text-slate-700',
                    )}
                  >
                    <span className={clsx('h-2 w-2 rounded-full', userStatusDotClass(option.name))} />
                    {option.name}
                  </button>
                </li>
              ))
            )}
          </ul>
        </>
      )}
    </div>
  )
}
