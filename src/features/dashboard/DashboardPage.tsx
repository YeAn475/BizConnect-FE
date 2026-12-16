import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import clsx from 'clsx'
import type { LucideIcon } from 'lucide-react'
import {
  ArrowRight,
  Bell,
  Building,
  Calendar,
  Check,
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

  const today = new Intl.DateTimeFormat('ko-KR', { month: 'long', day: 'numeric', weekday: 'long' }).format(new Date())
  const stats = [
    {
      label: '처리할 일',
      value: loading ? '–' : String(todos.filter((t) => t.urgent).reduce((a, t) => a + t.count, 0)),
    },
    { label: '안 읽은 알림', value: formatBadgeCount(alarmCount) || '0' },
    { label: '안 읽은 메시지', value: formatBadgeCount(chatCount) || '0' },
  ]

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-8">
      {/* 히어로: 인사 + 핵심 숫자 */}
      <section className="relative overflow-hidden rounded-3xl bg-[#0b2246] p-7 text-white shadow-[0_20px_40px_-24px_rgb(8_26_55/0.8)] animate-rise-in md:p-9">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(55%_80%_at_100%_0%,rgb(57_135_229/0.55),transparent_70%),radial-gradient(40%_60%_at_0%_100%,rgb(109_167_236/0.18),transparent_70%)]" />
        <div className="pointer-events-none absolute -right-10 -top-10 h-56 w-56 rounded-full border border-white/10" />
        <div className="pointer-events-none absolute -right-2 top-6 h-36 w-36 rounded-full border border-white/10" />
        <div className="relative flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="text-[13px] font-medium text-brand-200">{today}</p>
            <h1 className="mt-2 text-[28px] font-bold leading-tight tracking-tight md:text-[32px]">
              안녕하세요, {user?.name ?? ''}님
            </h1>
            <p className="mt-2 text-[15px] text-slate-300">
              {affiliated ? (
                <>
                  <span className="font-semibold text-white">{user?.companyName}</span> · 오늘 처리할 일을 모아뒀어요.
                </>
              ) : (
                '회사에 소속되면 주문·판매·일정 기능을 모두 쓸 수 있어요.'
              )}
            </p>
          </div>
          <dl className="flex gap-2.5">
            {stats.map((st) => (
              <div
                key={st.label}
                className="min-w-[104px] rounded-2xl border border-white/10 bg-white/[0.07] px-4 py-3 backdrop-blur-sm"
              >
                <dt className="text-xs font-medium text-slate-300">{st.label}</dt>
                <dd className="mt-1 text-2xl font-bold tabular-nums tracking-tight">{st.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {showGuide && <GuideCard steps={guide} />}

      <section>
        <SectionTitle title="처리할 일" description="숫자가 있는 항목을 눌러 바로 처리하세요." />
        {loading ? (
          <div className="grid gap-3 sm:grid-cols-2">
            {[0, 1].map((i) => (
              <div key={i} className="h-[76px] animate-pulse rounded-2xl border border-slate-200/80 bg-white" />
            ))}
          </div>
        ) : todos.length === 0 ? (
          <Card className="flex items-center gap-4 p-5">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 ring-1 ring-inset ring-emerald-100">
              <CircleCheck className="h-5 w-5" />
            </span>
            <div>
              <p className="text-[15px] font-semibold text-slate-900">지금 처리할 일이 없어요.</p>
              <p className="text-sm text-slate-500">새 요청이 오면 여기와 알림에 바로 표시돼요.</p>
            </div>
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
        <SectionTitle title="자주 쓰는 기능" />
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

function SectionTitle({ title, description }: { title: string; description?: string }) {
  return (
    <div className="mb-3.5 flex items-baseline justify-between gap-3">
      <h2 className="text-[17px] font-bold tracking-tight text-slate-900">{title}</h2>
      {description && <p className="text-[13px] text-slate-400">{description}</p>}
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
        'group flex items-center gap-4 rounded-2xl border bg-white p-4 shadow-card transition-all duration-200 hover:-translate-y-0.5 hover:shadow-card-hover',
        item.urgent ? 'border-amber-200/80' : 'border-slate-200/80',
      )}
    >
      <span
        className={clsx(
          'flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ring-1 ring-inset',
          item.urgent ? 'bg-amber-50 text-amber-600 ring-amber-100' : 'bg-brand-50 text-brand-600 ring-brand-100',
        )}
      >
        <Icon className="h-5 w-5" strokeWidth={2} />
      </span>
      <div className="min-w-0 flex-1">
        <p className="flex items-center gap-2 text-[15px] font-semibold text-slate-900">
          {item.label}
          <span
            className={clsx(
              'rounded-full px-2 py-0.5 text-xs font-bold tabular-nums',
              item.urgent ? 'bg-amber-100 text-amber-700' : 'bg-brand-100 text-brand-700',
            )}
          >
            {formatBadgeCount(item.count)}
          </span>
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
    <Card className="animate-rise-in">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-[17px] font-bold tracking-tight text-slate-900">시작하기</h2>
          <p className="mt-0.5 text-sm text-slate-500">아래 순서대로 하면 거래를 시작할 수 있어요.</p>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-[13px] font-semibold text-slate-500">
            {steps.filter((st) => st.done).length} / {steps.length} 완료
          </span>
          <span className="h-1.5 w-28 overflow-hidden rounded-full bg-slate-100">
            <span
              className="block h-full rounded-full bg-gradient-to-r from-brand-400 to-brand-600 transition-all"
              style={{ width: `${(steps.filter((st) => st.done).length / steps.length) * 100}%` }}
            />
          </span>
        </div>
      </div>
      <ol className="mt-5 flex flex-col gap-2.5">
        {steps.map((step, i) => {
          const current = i === currentIndex
          return (
            <li
              key={step.title}
              className={clsx(
                'flex items-center gap-4 rounded-xl p-4 transition-colors',
                current ? 'bg-brand-50/60 ring-1 ring-inset ring-brand-200' : 'bg-slate-50/60',
              )}
            >
              <span
                className={clsx(
                  'flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-bold',
                  step.done
                    ? 'bg-emerald-500 text-white'
                    : current
                      ? 'bg-gradient-to-b from-brand-500 to-brand-600 text-white shadow-brand'
                      : 'bg-white text-slate-400 ring-1 ring-inset ring-slate-200',
                )}
              >
                {step.done ? <Check className="h-4 w-4" strokeWidth={3} /> : i + 1}
              </span>
              <div className="min-w-0 flex-1">
                <p
                  className={clsx(
                    'text-[15px] font-semibold',
                    step.done ? 'text-slate-400 line-through' : 'text-slate-900',
                  )}
                >
                  {step.title}
                </p>
                {!step.done && <p className="mt-0.5 text-sm text-slate-600">{step.desc}</p>}
              </div>
              {current && step.action && (
                <Link
                  to={step.action.to}
                  className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-lg bg-gradient-to-b from-brand-500 to-brand-600 px-3.5 text-[13px] font-semibold text-white shadow-brand ring-1 ring-inset ring-brand-700/30 transition-all hover:from-brand-600 hover:to-brand-700"
                >
                  {step.action.label}
                  <ArrowRight className="h-3.5 w-3.5" />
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
        className="flex cursor-not-allowed flex-col items-center gap-2.5 rounded-2xl border border-dashed border-slate-200 bg-slate-50/60 px-4 py-5 text-center text-[13px] font-semibold text-slate-400"
      >
        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-slate-300">
          <Icon className="h-5 w-5" strokeWidth={2} />
        </span>
        {label}
      </div>
    )
  }
  return (
    <Link
      to={to}
      className="group flex flex-col items-center gap-2.5 rounded-2xl border border-slate-200/80 bg-white px-4 py-5 text-center text-[13px] font-semibold text-slate-700 shadow-card transition-all duration-200 hover:-translate-y-0.5 hover:border-brand-200 hover:text-slate-900 hover:shadow-card-hover"
    >
      <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-b from-brand-50 to-brand-100/70 text-brand-600 ring-1 ring-inset ring-brand-100 transition-colors group-hover:from-brand-500 group-hover:to-brand-600 group-hover:text-white">
        <Icon className="h-5 w-5" strokeWidth={2} />
      </span>
      {label}
    </Link>
  )
}
