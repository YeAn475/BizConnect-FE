import { CircleHelp } from 'lucide-react'

/** 라벨 옆 (?) 도움말: 마우스를 올리거나 키보드로 포커스하면 설명이 보임 */
export function HelpTip({ text }: { text: string }) {
  return (
    <span className="group/help relative inline-flex">
      <button
        type="button"
        aria-label={text}
        // label 안에 있어서 클릭 시 입력칸으로 포커스가 넘어가지 않게 함
        onClick={(e) => e.preventDefault()}
        className="inline-flex h-4 w-4 items-center justify-center rounded-full text-slate-400 transition-colors hover:text-brand-600 focus-visible:text-brand-600 focus-visible:outline-none"
      >
        <CircleHelp className="h-4 w-4" strokeWidth={2} />
      </button>
      <span
        role="tooltip"
        className="pointer-events-none invisible absolute bottom-full left-1/2 z-50 mb-2 w-64 -translate-x-1/2 whitespace-pre-line rounded-xl bg-slate-900 px-3.5 py-2.5 text-xs font-normal leading-relaxed text-slate-100 opacity-0 shadow-pop transition-opacity duration-150 group-focus-within/help:visible group-focus-within/help:opacity-100 group-hover/help:visible group-hover/help:opacity-100"
      >
        {text}
        <span className="absolute left-1/2 top-full -translate-x-1/2 border-[5px] border-transparent border-t-slate-900" />
      </span>
    </span>
  )
}
