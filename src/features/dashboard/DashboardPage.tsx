import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import clsx from 'clsx'
import type { LucideIcon } from 'lucide-react'
import {
  ArrowRight,
  Bell,
  Building,
  Calendar,
  Circle,
  CircleCheck,
  ClipboardCheck,
  ClipboardList,
  Handshake,
  HelpCircle,
  MessageSquare,
  Package,
  ShoppingCart,
  UserPlus,
} from 'lucide-react'
import { friendApi } from '@/api/friendApi'
import { orderBuyerApi } from '@/api/orderBuyerApi'
import { orderSupplierApi } from '@/api/orderSupplierApi'
import { cartBuyerApi } from '@/api/cartBuyerApi'
import { connectionApi } from '@/api/connectionApi'
import { companyMemberApi } from '@/api/companyMemberApi'
import { inquiryApi } from '@/api/inquiryApi'
import { useAuthStore } from '@/stores/useAuthStore'
import { useUnreadStore } from '@/stores/useUnreadStore'
import { usePermission } from '@/lib/permissions'
import { isUnaffiliated } from '@/lib/company'
import { formatBadgeCount } from '@/lib/badge'
import { Card } from '@/components/common/Card'

/** 서버에서 받아오는 "처리할 일" 개수 (실패한 항목은 0으로 둠) */
interface HomeData {
  receivedOrders: number // 내가 승인·거절해야 하는 주문
  myPendingOrders: number // 공급사 승인을 기다리는 내 주문
  friendRequests: number
  connectionRequests: number // 수락할 거래 요청 (관리자)
  joinRequests: number // 승인할 가입 요청 (관리자)
  pendingInquiries: number // 답변할 문의 (운영관리자)
  hasPartner: boolean // 거래중인 공급사가 하나라도 있는지 (시작 가이드용)
  hasAnyOrder: boolean
}

const EMPTY: HomeData = {
  receivedOrders: 0,
  myPendingOrders: 0,
  friendRequests: 0,
  connectionRequests: 0,
  joinRequests: 0,
  pendingInquiries: 0,
  hasPartner: false,
  hasAnyOrder: false,
}

async function count<T>(promise: Promise<T[]>, filter: (item: T) => boolean = () => true) {
  try {
    return (await promise).filter(filter).length
  } catch {
    return 0
  }
}

export function DashboardPage() {
  const user = useAuthStore((s) => s.user)
  const alarmCount = useUnreadStore((s) => s.alarmCount)
  const chatCount = useUnreadStore((s) => s.chatCount)
  const canManageCompany = usePermission('manageCompany')
  const canAnswerInquiry = usePermission('answerInquiry')
  const canCreateProduct = usePermission('createProduct')
  const [data, setData] = useState<HomeData | null>(null)

  useEffect(() => {
    async function load() {
      const [
        receivedOrders,
        buyerOrders,
        friendRequests,
        connectionRequests,
        joinRequests,
        pendingInquiries,
        partners,
      ] = await Promise.all([
        count(orderSupplierApi.list({ page: 0, size: 50 }), (o) => o.status === 'PENDING'),
        orderBuyerApi.list({ page: 0, size: 50 }).catch(() => []),
        count(friendApi.received({ page: 0, size: 50 }), (r) => r.status === 'PENDING'),
        canManageCompany ? count(connectionApi.received(), (c) => c.status === 'PENDING') : Promise.resolve(0),
        canManageCompany ? count(companyMemberApi.pendingJoinRequests()) : Promise.resolve(0),
        canAnswerInquiry ? count(inquiryApi.list({ page: 0, size: 50, status: 'PENDING' })) : Promise.resolve(0),
        count(cartBuyerApi.suppliers({ page: 0, size: 1 })),
      ])
      setData({
        receivedOrders,
        myPendingOrders: buyerOrders.filter((o) => o.orderStatus === 'PENDING').length,
        friendRequests,
        connectionRequests,
        joinRequests,
        pendingInquiries,
        hasPartner: partners > 0,
        hasAnyOrder: buyerOrders.length > 0 || receivedOrders > 0,
      })
    }
    load()
  }, [canManageCompany, canAnswerInquiry])

  const d = data ?? EMPTY
  const loading = data === null

  // 지금 내가 처리해야 하는 일 (개수가 있는 것만 보여줌)
  const todos: TodoItem[] = [
    {
      count: d.receivedOrders,
      label: '승인할 주문',
      hint: '구매사가 넣은 주문을 승인·거절하세요',
      to: '/supplier/orders',
      icon: ClipboardCheck,
      urgent: true,
    },
    {
      count: d.connectionRequests,
      label: '수락할 거래 요청',
      hint: '수락하면 그 구매사에 상품을 배정할 수 있어요',
      to: '/company/connections',
      icon: Handshake,
      urgent: true,
    },
    {
      count: d.joinRequests,
      label: '승인할 가입 요청',
      hint: '우리 회사에 가입하려는 사람이 있어요',
      to: '/company',
      icon: UserPlus,
      urgent: true,
    },
    {
      count: d.pendingInquiries,
      label: '답변할 문의',
      hint: '답변을 기다리는 문의가 있어요',
      to: '/inquiries',
      icon: HelpCircle,
      urgent: true,
    },
    {
      count: d.friendRequests,
      label: '친구 요청',
      hint: '수락하면 바로 채팅할 수 있어요',
      to: '/friends/requests',
      icon: UserPlus,
    },
    {
      count: alarmCount,
      label: '안 읽은 알림',
      hint: '알림에서 요청을 바로 처리할 수 있어요',
      to: '/alarms',
      icon: Bell,
    },
    { count: chatCount, label: '안 읽은 메시지', hint: '채팅방에서 확인하세요', to: '/chat', icon: MessageSquare },
    {
      count: d.myPendingOrders,
      label: '승인 대기 중인 내 주문',
      hint: '공급사가 확인하면 알림으로 알려드려요',
      to: '/buyer/orders',
      icon: ClipboardList,
    },
  ].filter((t) => t.count > 0)

  // 처음 쓰는 사람을 위한 시작 가이드 (모두 끝나면 숨김)
  const affiliated = user != null && !isUnaffiliated(user.companyNo)
  const guide: GuideStep[] = [
    {
      done: affiliated,
      title: '회사에 소속되기',
      desc: '회사 찾기에서 우리 회사를 찾아 가입을 요청하세요. 회사 관리자가 승인하면 완료됩니다.',
      action: { to: '/company/directory', label: '회사 찾기' },
    },
    {
      done: d.hasPartner,
      title: '거래처 연결하기',
      desc: canManageCompany
        ? '회사 찾기에서 공급사에 “거래 요청”을 보내세요. 공급사가 수락하면 상품을 볼 수 있어요.'
        : '회사 관리자에게 공급사와 거래처 연결을 요청하세요. 연결되면 상품을 볼 수 있어요.',
      action: canManageCompany ? { to: '/company/directory', label: '공급사 찾기' } : undefined,
    },
    {
      done: d.hasAnyOrder,
      title: '첫 주문 넣기',
      desc: '주문하기에서 공급사를 고르고 상품과 수량을 정해 주문하세요.',
      action: { to: '/buyer/orders/new', label: '주문하기' },
    },
  ]
  const showGuide = !loading && guide.some((g) => !g.done)

  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">안녕하세요, {user?.name ?? ''}님</h1>
        <p className="mt-1 text-[15px] text-slate-500">
          {affiliated ? `${user?.companyName} · ` : ''}오늘 처리할 일을 모아뒀어요.
        </p>
      </div>

      {showGuide && <GuideCard steps={guide} />}

      <section>
        <h2 className="mb-3 text-base font-semibold text-slate-900">처리할 일</h2>
        {loading ? (
          <Card className="text-sm text-slate-400">불러오는 중...</Card>
        ) : todos.length === 0 ? (
          <Card className="flex items-center gap-3 text-[15px] text-slate-600">
            <CircleCheck className="h-5 w-5 text-emerald-500" />
            지금 처리할 일이 없어요.
          </Card>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2">
            {todos.map((t) => (
              <TodoCard key={t.label} item={t} />
            ))}
          </div>
        )}
      </section>

      <section>
        <h2 className="mb-3 text-base font-semibold text-slate-900">자주 쓰는 기능</h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          <QuickAction to="/buyer/orders/new" label="주문하기" icon={ShoppingCart} disabled={!affiliated} />
          <QuickAction to="/chat" label="채팅" icon={MessageSquare} />
          <QuickAction to="/schedules/new" label="일정 등록" icon={Calendar} disabled={!affiliated} />
          <QuickAction to="/company/directory" label="회사 찾기" icon={Building} />
          <QuickAction to="/inquiries/new" label="문의하기" icon={HelpCircle} />
          {canCreateProduct ? (
            <QuickAction to="/supplier/products/new" label="상품 등록" icon={Package} disabled={!affiliated} />
          ) : (
            <QuickAction to="/friends/search" label="친구 찾기" icon={UserPlus} />
          )}
        </div>
      </section>
    </div>
  )
}

interface TodoItem {
  count: number
  label: string
  hint: string
  to: string
  icon: LucideIcon
  urgent?: boolean
}

function TodoCard({ item }: { item: TodoItem }) {
  const Icon = item.icon
  return (
    <Link
      to={item.to}
      className={clsx(
        'group flex items-center gap-4 rounded-xl border bg-white p-4 shadow-sm transition-colors hover:border-brand-300',
        item.urgent ? 'border-amber-200' : 'border-slate-200',
      )}
    >
      <span
        className={clsx(
          'flex h-11 w-11 shrink-0 items-center justify-center rounded-lg',
          item.urgent ? 'bg-amber-50 text-amber-600' : 'bg-brand-50 text-brand-600',
        )}
      >
        <Icon className="h-5 w-5" strokeWidth={2} />
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-[15px] font-semibold text-slate-900">
          {item.label}{' '}
          <span className={item.urgent ? 'text-amber-600' : 'text-brand-600'}>{formatBadgeCount(item.count)}</span>
        </p>
        <p className="truncate text-sm text-slate-500">{item.hint}</p>
      </div>
      <ArrowRight className="h-4 w-4 shrink-0 text-slate-300 transition-transform group-hover:translate-x-0.5 group-hover:text-brand-500" />
    </Link>
  )
}

interface GuideStep {
  done: boolean
  title: string
  desc: string
  action?: { to: string; label: string }
}

function GuideCard({ steps }: { steps: GuideStep[] }) {
  // 아직 안 한 첫 단계를 "지금 할 일"로 강조
  const currentIndex = steps.findIndex((s) => !s.done)
  return (
    <Card className="border-brand-200 bg-brand-50/40">
      <h2 className="text-base font-semibold text-slate-900">시작하기</h2>
      <p className="mt-0.5 text-sm text-slate-500">아래 순서대로 하면 거래를 시작할 수 있어요.</p>
      <ol className="mt-4 flex flex-col gap-3">
        {steps.map((step, i) => {
          const current = i === currentIndex
          return (
            <li
              key={step.title}
              className={clsx(
                'flex items-start gap-3 rounded-lg p-3',
                current ? 'bg-white shadow-sm ring-1 ring-brand-200' : 'opacity-80',
              )}
            >
              {step.done ? (
                <CircleCheck className="mt-0.5 h-5 w-5 shrink-0 text-emerald-500" />
              ) : (
                <Circle className={clsx('mt-0.5 h-5 w-5 shrink-0', current ? 'text-brand-500' : 'text-slate-300')} />
              )}
              <div className="min-w-0 flex-1">
                <p
                  className={clsx(
                    'text-[15px] font-semibold',
                    step.done ? 'text-slate-400 line-through' : 'text-slate-900',
                  )}
                >
                  {i + 1}. {step.title}
                </p>
                {!step.done && <p className="mt-0.5 text-sm text-slate-600">{step.desc}</p>}
              </div>
              {current && step.action && (
                <Link
                  to={step.action.to}
                  className="shrink-0 rounded-md bg-brand-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-brand-700"
                >
                  {step.action.label}
                </Link>
              )}
            </li>
          )
        })}
      </ol>
    </Card>
  )
}

function QuickAction({
  to,
  label,
  icon: Icon,
  disabled,
}: {
  to: string
  label: string
  icon: LucideIcon
  disabled?: boolean
}) {
  if (disabled) {
    return (
      <div
        title="회사에 소속된 뒤 이용할 수 있어요"
        aria-disabled="true"
        className="flex cursor-not-allowed flex-col items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 p-4 text-center text-sm font-medium text-slate-400"
      >
        <Icon className="h-5 w-5 text-slate-300" strokeWidth={2} />
        {label}
      </div>
    )
  }
  return (
    <Link
      to={to}
      className="flex flex-col items-center gap-2 rounded-xl border border-slate-200 bg-white p-4 text-center text-sm font-medium text-slate-700 shadow-sm transition-colors hover:border-brand-300 hover:bg-brand-50"
    >
      <Icon className="h-5 w-5 text-brand-600" strokeWidth={2} />
      {label}
    </Link>
  )
}
