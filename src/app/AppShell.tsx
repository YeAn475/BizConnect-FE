import { useEffect, useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { userApi } from '@/api/userApi'
import { useAuthStore } from '@/stores/useAuthStore'
import { useUnreadStore } from '@/stores/useUnreadStore'
import { MobileSidebar, Sidebar } from './Sidebar'
import { Topbar } from './Topbar'
import { useRealtimeNotifications } from '@/hooks/useRealtimeNotifications'
import { StatusPrompt } from './StatusPrompt'

// 실시간 푸시가 기본이고, 폴링은 연결이 끊겼을 때를 위한 안전망
const UNREAD_REFRESH_INTERVAL_MS = 60_000

export function AppShell() {
  const setUser = useAuthStore((s) => s.setUser)
  useRealtimeNotifications()
  const location = useLocation()
  const [menuOpenAt, setMenuOpenAt] = useState<string | null>(null)
  // 모바일 메뉴는 페이지를 이동하면 자동으로 닫힘 (열 때의 경로와 지금 경로가 다르면 닫힌 것으로 봄)
  const mobileMenuOpen = menuOpenAt === location.pathname
  // 서버에서 최신 프로필(근무 상태 포함)을 받아온 뒤에만 출근 상태 질문을 띄움
  const [profileLoaded, setProfileLoaded] = useState(false)

  useEffect(() => {
    userApi
      .getProfile()
      .then((profile) => {
        setUser(profile)
        setProfileLoaded(true)
      })
      .catch(() => {
        // RequireAuth / the response interceptor already handles redirecting on auth failure.
      })
  }, [setUser])

  // 안 읽은 알림/채팅 개수를 주기적으로 갱신 (상단 종 아이콘, 사이드바 배지)
  useEffect(() => {
    const refresh = useUnreadStore.getState().refresh
    refresh()
    const timer = window.setInterval(refresh, UNREAD_REFRESH_INTERVAL_MS)
    // 다른 탭에 있다가 돌아왔을 때 바로 갱신
    window.addEventListener('focus', refresh)
    return () => {
      window.clearInterval(timer)
      window.removeEventListener('focus', refresh)
    }
  }, [])

  return (
    <div className="flex min-h-screen bg-slate-50">
      <Sidebar />
      <MobileSidebar open={mobileMenuOpen} onClose={() => setMenuOpenAt(null)} />
      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar onOpenMenu={() => setMenuOpenAt(location.pathname)} />
        <main className="flex-1 overflow-y-auto p-4 md:p-8">
          <Outlet />
        </main>
      </div>
      <StatusPrompt profileLoaded={profileLoaded} />
    </div>
  )
}
