import type { LucideIcon } from 'lucide-react'
import {
  Bell,
  Building,
  Building2,
  Calendar,
  ClipboardCheck,
  ClipboardList,
  Handshake,
  HelpCircle,
  House,
  MessageSquare,
  Megaphone,
  Package,
  Share2,
  ShoppingCart,
  Users,
} from 'lucide-react'
import type { Permission } from '@/lib/permissions'

export interface NavItem {
  to: string
  label: string
  // 마우스를 올리면 보이는 한 줄 설명 (이 메뉴에서 무엇을 하는지)
  hint: string
  icon: LucideIcon
  // 지정하면 해당 권한이 있을 때만 메뉴에 표시
  permission?: Permission
  // 안 읽은 개수 배지 종류
  badge?: 'alarm' | 'chat'
  // 회사에 소속되어야 쓸 수 있는 메뉴 ("회사 소속 아님"이면 비활성화)
  requiresCompany?: boolean
}

export interface NavGroup {
  title: string
  items: NavItem[]
}

export const homeNavItem: NavItem = { to: '/', label: '홈', hint: '오늘 처리할 일과 시작 가이드', icon: House }

/*
 * 메뉴는 "하려는 일" 기준으로 묶는다.
 * (기존: 구매자/공급자 모드를 전환해야 메뉴가 보여서 어디에 무엇이 있는지 찾기 어려웠음)
 */
export const navGroups: NavGroup[] = [
  {
    title: '구매',
    items: [
      {
        to: '/buyer/suppliers',
        label: '주문하기',
        requiresCompany: true,
        hint: '거래중인 공급사의 상품을 보고 주문합니다',
        icon: ShoppingCart,
      },
      {
        to: '/buyer/orders',
        label: '내 주문',
        requiresCompany: true,
        hint: '우리 회사가 넣은 주문과 진행 상태',
        icon: ClipboardList,
      },
    ],
  },
  {
    title: '판매',
    items: [
      {
        to: '/supplier/orders',
        label: '받은 주문',
        requiresCompany: true,
        hint: '구매사가 넣은 주문을 승인·거절합니다',
        icon: ClipboardCheck,
      },
      {
        to: '/supplier/products',
        label: '내 상품',
        requiresCompany: true,
        hint: '우리 회사가 판매하는 상품',
        icon: Package,
      },
      {
        to: '/supplier/assignments',
        label: '거래처별 상품',
        requiresCompany: true,
        hint: '구매사마다 보여줄 상품을 정합니다',
        icon: Share2,
        permission: 'manageAssignments',
      },
    ],
  },
  {
    title: '소통',
    items: [
      { to: '/alarms', label: '알림', hint: '요청과 처리 결과를 확인하고 바로 처리합니다', icon: Bell, badge: 'alarm' },
      { to: '/chat', label: '채팅', hint: '1:1·단체 대화', icon: MessageSquare, badge: 'chat' },
      { to: '/friends', label: '친구', hint: '다른 회사 담당자를 찾아 친구를 맺습니다', icon: Users },
    ],
  },
  {
    title: '회사',
    items: [
      {
        to: '/company',
        label: '우리 회사',
        requiresCompany: true,
        hint: '회사 정보와 구성원, 가입 요청 관리',
        icon: Building2,
      },
      {
        to: '/company/connections',
        label: '거래처',
        requiresCompany: true,
        hint: '거래 요청을 수락하거나 보낸 요청을 확인합니다',
        icon: Handshake,
        permission: 'manageCompany',
      },
      {
        to: '/company/directory',
        label: '회사 찾기',
        hint: '회사에 가입하거나 공급사에 거래를 요청합니다',
        icon: Building,
      },
    ],
  },
  {
    title: '게시판',
    items: [
      { to: '/notices', label: '공지사항', hint: '운영팀 공지', icon: Megaphone },
      { to: '/schedules', label: '일정', requiresCompany: true, hint: '회사 사람들과 공유하는 캘린더', icon: Calendar },
      { to: '/inquiries', label: '문의', hint: '운영팀에 질문하고 답변을 받습니다', icon: HelpCircle },
    ],
  },
]

// 다른 메뉴 경로의 앞부분과 같은 메뉴는 정확히 그 경로일 때만 선택 표시 (예: /company vs /company/directory)
const allPaths = [homeNavItem, ...navGroups.flatMap((g) => g.items)].map((i) => i.to)
export function isExactMatchItem(to: string) {
  return to === '/' || allPaths.some((p) => p !== to && p.startsWith(`${to}/`))
}
