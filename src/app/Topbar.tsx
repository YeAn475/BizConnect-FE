import { Link } from 'react-router-dom'
import { Bell, Building2, LogOut, Menu } from 'lucide-react'
import { useAuthStore } from '@/stores/useAuthStore'
import { useUnreadStore } from '@/stores/useUnreadStore'
import { CountBadge } from '@/components/common/CountBadge'
import { useLogout } from '@/hooks/useLogout'
import { isUnaffiliated, companyLabel } from '@/lib/company'
import { MyStatusMenu } from './MyStatusMenu'

export function Topbar({ onOpenMenu }: { onOpenMenu: () => void }) {
  const user = useAuthStore((s) => s.user)
  const logout = useLogout()
  const alarmCount = useUnreadStore((s) => s.alarmCount)
  const unaffiliated = user != null && isUnaffiliated(user.companyNo)

  return (
    <header className="flex items-center justify-between gap-3 border-b border-slate-200 bg-white px-4 py-3 md:px-6">
      <div className="flex min-w-0 items-center gap-2">
        <button
          onClick={onOpenMenu}
          aria-label="메뉴 열기"
          className="rounded-md p-2 text-slate-600 hover:bg-slate-100 md:hidden"
        >
          <Menu className="h-5 w-5" />
        </button>
        {/* 지금 어느 회사로 일하고 있는지 항상 보이게 */}
        {unaffiliated ? (
          <Link
            to="/company/directory"
            className="truncate rounded-full bg-amber-50 px-3 py-1.5 text-sm font-medium text-amber-800 ring-1 ring-inset ring-amber-200 hover:bg-amber-100"
          >
            소속 회사가 없습니다 · 회사 찾기 →
          </Link>
        ) : (
          <Link
            to="/company"
            className="flex min-w-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-100"
          >
            <Building2 className="h-4 w-4 shrink-0 text-slate-400" />
            <span className="truncate">{companyLabel(user?.companyName)}</span>
          </Link>
        )}
      </div>

      <div className="flex shrink-0 items-center gap-2">
        <MyStatusMenu />
        <Link
          to="/alarms"
          className="relative rounded-md p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-700"
          aria-label="알림"
          title="알림"
        >
          <Bell className="h-5 w-5" strokeWidth={2} />
          <CountBadge count={alarmCount} className="absolute -right-1 -top-0.5 ring-2 ring-white" />
        </Link>
        <Link
          to="/profile"
          className="flex items-center gap-2 rounded-md px-2 py-1 hover:bg-slate-100"
          title="내 프로필"
        >
          <span className="flex h-8 w-8 items-center justify-center overflow-hidden rounded-full bg-brand-600 text-xs font-semibold text-white">
            {user?.imageUrl ? (
              <img src={user.imageUrl} alt="" className="h-full w-full object-cover" />
            ) : (
              (user?.name?.slice(0, 1) ?? '?')
            )}
          </span>
          <span className="hidden text-sm font-medium text-slate-800 sm:block">{user?.name ?? '사용자'}</span>
        </Link>
        <button
          onClick={logout}
          className="rounded-md p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          aria-label="로그아웃"
          title="로그아웃"
        >
          <LogOut className="h-4 w-4" strokeWidth={2} />
        </button>
      </div>
    </header>
  )
}
