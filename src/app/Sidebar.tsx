import clsx from 'clsx'
import { NavLink } from 'react-router-dom'
import { Boxes, Lock, X } from 'lucide-react'
import { isUnaffiliated } from '@/lib/company'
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
        className="flex cursor-not-allowed items-center gap-3 rounded-lg px-3 py-2 text-[15px] font-medium text-slate-500"
      >
        <Icon className="h-[18px] w-[18px] shrink-0" strokeWidth={2} />
        <span className="flex-1">{item.label}</span>
        <Lock className="h-3.5 w-3.5 text-slate-500" />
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
          'flex items-center gap-3 rounded-lg px-3 py-2 text-[15px] font-medium transition-colors',
          isActive ? 'bg-white text-brand-800 shadow-sm' : 'text-slate-300 hover:bg-white/10 hover:text-white',
        )
      }
    >
      <Icon className="h-[18px] w-[18px] shrink-0" strokeWidth={2} />
      <span className="flex-1">{item.label}</span>
      <CountBadge count={badgeCount} />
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
      <p className="px-3 pb-1.5 text-xs font-semibold text-slate-400">{group.title}</p>
      <nav className="flex flex-col gap-0.5">
        {items.map((item) => (
          <NavRow key={item.to} item={item} />
        ))}
      </nav>
    </div>
  )
}

function SidebarContent({ onClose }: { onClose?: () => void }) {
  return (
    <>
      <div className="flex items-center justify-between px-2 pt-1">
        <div className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-brand-500 text-white">
            <Boxes className="h-5 w-5" strokeWidth={2.25} />
          </span>
          <div>
            <p className="text-base font-bold tracking-tight text-white">BizConnect</p>
            <p className="text-xs text-slate-400">B2B 거래 · 협업</p>
          </div>
        </div>
        {onClose && (
          <button
            onClick={onClose}
            aria-label="메뉴 닫기"
            className="rounded-md p-1.5 text-slate-300 hover:bg-white/10"
          >
            <X className="h-5 w-5" />
          </button>
        )}
      </div>

      <NavRow item={homeNavItem} />

      {navGroups.map((group) => (
        <NavGroupBlock key={group.title} group={group} />
      ))}
    </>
  )
}

/** 데스크톱: 항상 보이는 사이드바 */
export function Sidebar() {
  return (
    <aside className="hidden w-60 shrink-0 flex-col gap-5 overflow-y-auto bg-brand-950 p-4 md:flex">
      <SidebarContent />
    </aside>
  )
}

/** 모바일: 상단바의 메뉴 버튼으로 여는 서랍 */
export function MobileSidebar({ open, onClose }: { open: boolean; onClose: () => void }) {
  if (!open) return null
  return (
    <div className="fixed inset-0 z-50 md:hidden">
      <button aria-label="메뉴 닫기" className="absolute inset-0 bg-slate-900/50" onClick={onClose} />
      <aside className="relative flex h-full w-72 flex-col gap-5 overflow-y-auto bg-brand-950 p-4 shadow-xl">
        <SidebarContent onClose={onClose} />
      </aside>
    </div>
  )
}
