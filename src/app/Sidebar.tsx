import clsx from 'clsx'
import { NavLink } from 'react-router-dom'
import { Boxes, Lock, X } from 'lucide-react'
import { companyLabel, isUnaffiliated } from '@/lib/company'
import { useAuthStore } from '@/stores/useAuthStore'
import { hasPermission } from '@/lib/permissions'
import { useUnreadStore } from '@/stores/useUnreadStore'
import { CountBadge } from '@/components/common/CountBadge'
import { homeNavItem, isExactMatchItem, navGroups, type NavGroup, type NavItem } from './nav'

function NavRow({ item }: { item: NavItem }) {
  const Icon = item.icon
  const badgeCount = useUnreadStore((s) =>
    item.badge === 'alarm' ? s.alarmCount : item.badge === 'chat' ? s.chatCount : 0,
  )
  const unaffiliated = useAuthStore((s) => s.user != null && isUnaffiliated(s.user.companyNo))
  // 회사 소속이 필요한 메뉴: 소속 전에는 비활성화 (클릭 불가)
  if (item.requiresCompany && unaffiliated) {
    return (
      <div
        title="회사에 소속된 뒤 이용할 수 있어요"
        aria-disabled="true"
        className="flex cursor-not-allowed items-center gap-3 rounded-xl px-3 py-2 text-[14.5px] font-medium text-slate-600"
      >
        <Icon className="h-[18px] w-[18px] shrink-0" strokeWidth={2} />
        <span className="flex-1">{item.label}</span>
        <Lock className="h-3.5 w-3.5 text-slate-600" />
      </div>
    )
  }
  return (
    <NavLink
      to={item.to}
      end={isExactMatchItem(item.to)}
      title={item.hint}
      className={({ isActive }) =>
        clsx(
          'group relative flex items-center gap-3 rounded-xl px-3 py-2 text-[14.5px] font-medium transition-all duration-150',
          isActive
            ? 'bg-gradient-to-r from-white/[0.14] to-white/[0.04] text-white shadow-[inset_0_1px_0_rgb(255_255_255/0.08)] ring-1 ring-inset ring-white/10'
            : 'text-slate-400 hover:bg-white/[0.06] hover:text-slate-100',
        )
      }
    >
      {({ isActive }) => (
        <>
          {isActive && (
            <span className="absolute -left-4 top-1/2 h-5 w-1 -translate-y-1/2 rounded-r-full bg-brand-300 shadow-[0_0_12px_rgb(109_167_236/0.8)]" />
          )}
          <Icon
            className={clsx(
              'h-[18px] w-[18px] shrink-0 transition-colors',
              isActive ? 'text-brand-300' : 'text-slate-500 group-hover:text-slate-300',
            )}
            strokeWidth={2}
          />
          <span className="flex-1">{item.label}</span>
          <CountBadge count={badgeCount} />
        </>
      )}
    </NavLink>
  )
}

function NavGroupBlock({ group }: { group: NavGroup }) {
  const roleNo = useAuthStore((s) => s.user?.roleNo)
  // 권한이 없는 메뉴는 숨김
  const items = group.items.filter((item) => !item.permission || hasPermission(roleNo, item.permission))
  if (items.length === 0) return null
  return (
    <div>
      <p className="px-3 pb-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-500">{group.title}</p>
      <nav className="flex flex-col gap-0.5">
        {items.map((item) => (
          <NavRow key={item.to} item={item} />
        ))}
      </nav>
    </div>
  )
}

function SidebarUserCard() {
  const user = useAuthStore((s) => s.user)
  if (!user) return null
  return (
    <NavLink
      to="/profile"
      className="mt-auto flex items-center gap-3 rounded-xl border border-white/10 bg-white/[0.04] p-3 transition-colors hover:bg-white/[0.08]"
    >
      <span className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full bg-gradient-to-br from-brand-400 to-brand-700 text-sm font-semibold text-white ring-2 ring-white/10">
        {user.imageUrl ? (
          <img src={user.imageUrl} alt="" className="h-full w-full object-cover" />
        ) : (
          user.name.slice(0, 1)
        )}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-sm font-semibold text-white">{user.name}</span>
        <span className="block truncate text-xs text-slate-400">
          {user.roleName} · {companyLabel(user.companyName)}
        </span>
      </span>
    </NavLink>
  )
}

function SidebarContent({ onClose }: { onClose?: () => void }) {
  return (
    <>
      <div className="flex items-center justify-between px-2 pt-1">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-brand-400 via-brand-500 to-brand-700 text-white shadow-[0_6px_20px_-6px_rgb(57_135_229/0.7)] ring-1 ring-white/20">
            <Boxes className="h-5 w-5" strokeWidth={2.25} />
          </span>
          <div>
            <p className="text-[17px] font-bold tracking-tight text-white">BizConnect</p>
            <p className="text-[11.5px] font-medium text-slate-400">B2B 거래 · 협업 플랫폼</p>
          </div>
        </div>
        {onClose && (
          <button
            onClick={onClose}
            aria-label="메뉴 닫기"
            className="rounded-lg p-1.5 text-slate-300 hover:bg-white/10"
          >
            <X className="h-5 w-5" />
          </button>
        )}
      </div>

      <NavRow item={homeNavItem} />

      {navGroups.map((group) => (
        <NavGroupBlock key={group.title} group={group} />
      ))}

      <SidebarUserCard />
    </>
  )
}

/** 데스크톱: 항상 보이는 사이드바 */
export function Sidebar() {
  return (
    <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col gap-6 overflow-y-auto bg-[radial-gradient(120%_60%_at_0%_0%,#163a6b_0%,transparent_60%),linear-gradient(180deg,#0b2246_0%,#081a37_100%)] px-4 py-5 md:flex">
      <SidebarContent />
    </aside>
  )
}

/** 모바일: 상단바의 메뉴 버튼으로 여는 서랍 */
export function MobileSidebar({ open, onClose }: { open: boolean; onClose: () => void }) {
  if (!open) return null
  return (
    <div className="fixed inset-0 z-50 md:hidden">
      <button
        aria-label="메뉴 닫기"
        className="absolute inset-0 bg-slate-900/50 backdrop-blur-[2px]"
        onClick={onClose}
      />
      <aside className="relative flex h-full w-72 flex-col gap-6 overflow-y-auto bg-[linear-gradient(180deg,#0b2246_0%,#081a37_100%)] px-4 py-5 shadow-pop animate-fade-in">
        <SidebarContent onClose={onClose} />
      </aside>
    </div>
  )
}
