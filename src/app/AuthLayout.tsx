import { Outlet } from 'react-router-dom'
import { Boxes, ClipboardCheck, MessageSquare, ShieldCheck, Store } from 'lucide-react'

const FEATURES = [
  { icon: Store, title: '거래처별 상품 카탈로그', text: '구매사마다 보여줄 상품을 따로 배정합니다' },
  { icon: ClipboardCheck, title: '주문 승인 흐름', text: '주문 접수부터 승인·종료까지 한 화면에서' },
  { icon: MessageSquare, title: '실시간 협업 채팅', text: '담당자 간 1:1·단체 대화와 안 읽은 알림' },
]

export function AuthLayout() {
  return (
    <div className="flex min-h-screen bg-canvas">
      {/* 왼쪽: 브랜드 패널 */}
      <div className="relative hidden w-[44%] flex-col justify-between overflow-hidden bg-[#081a37] p-12 text-white lg:flex">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_50%_at_15%_10%,rgb(57_135_229/0.45),transparent_70%),radial-gradient(50%_45%_at_90%_95%,rgb(109_167_236/0.22),transparent_70%)]" />
        <div className="pointer-events-none absolute inset-0 opacity-[0.07] [background-image:linear-gradient(rgb(255_255_255)_1px,transparent_1px),linear-gradient(90deg,rgb(255_255_255)_1px,transparent_1px)] [background-size:44px_44px] [mask-image:radial-gradient(ellipse_at_30%_30%,black,transparent_75%)]" />

        <div className="relative flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-brand-400 via-brand-500 to-brand-700 shadow-[0_8px_24px_-8px_rgb(57_135_229/0.9)] ring-1 ring-white/20">
            <Boxes className="h-5 w-5" strokeWidth={2.25} />
          </span>
          <span className="text-lg font-bold tracking-tight">BizConnect</span>
        </div>

        <div className="relative max-w-md">
          <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-brand-100 ring-1 ring-inset ring-white/15">
            <ShieldCheck className="h-3.5 w-3.5" />
            B2B 거래 · 협업 플랫폼
          </span>
          <h1 className="mt-5 text-[38px] font-bold leading-[1.25] tracking-tight">
            거래처와의 업무를
            <br />
            <span className="bg-gradient-to-r from-white to-brand-200 bg-clip-text text-transparent">
              한 곳에서 연결하세요
            </span>
          </h1>
          <p className="mt-4 text-[15px] leading-relaxed text-slate-300">
            상품, 주문, 채팅, 승인까지 — B2B 파트너십 운영에 필요한 모든 기능을 하나의 플랫폼에서 관리합니다.
          </p>
          <ul className="mt-10 flex flex-col gap-3">
            {FEATURES.map(({ icon: Icon, title, text }) => (
              <li
                key={title}
                className="flex items-center gap-4 rounded-2xl border border-white/10 bg-white/[0.04] p-4 backdrop-blur-sm"
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-500/20 text-brand-200 ring-1 ring-inset ring-brand-300/20">
                  <Icon className="h-5 w-5" strokeWidth={2} />
                </span>
                <span>
                  <span className="block text-sm font-semibold text-white">{title}</span>
                  <span className="block text-[13px] text-slate-400">{text}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>

        <p className="relative text-xs text-slate-500">© {new Date().getFullYear()} BizConnect. All rights reserved.</p>
      </div>

      {/* 오른쪽: 폼 */}
      <div className="flex flex-1 items-center justify-center px-4 py-10">
        <div className="w-full max-w-[420px] animate-rise-in">
          <div className="mb-8 flex flex-col items-center text-center lg:hidden">
            <span className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-brand-400 to-brand-700 text-white shadow-brand">
              <Boxes className="h-5 w-5" strokeWidth={2.25} />
            </span>
            <p className="text-2xl font-bold tracking-tight text-slate-900">BizConnect</p>
            <p className="mt-1 text-sm text-slate-500">B2B 거래 · 협업 플랫폼</p>
          </div>
          <div className="rounded-3xl border border-slate-200/80 bg-white p-8 shadow-[0_1px_2px_rgb(15_23_42/0.04),0_24px_48px_-24px_rgb(15_23_42/0.25)]">
            <Outlet />
          </div>
        </div>
      </div>
    </div>
  )
}
