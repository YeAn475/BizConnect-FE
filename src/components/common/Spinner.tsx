export function Spinner({ label = '불러오는 중...' }: { label?: string }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-16 text-sm text-slate-400">
      <span className="relative flex h-8 w-8">
        <span className="absolute inset-0 rounded-full border-[3px] border-brand-100" />
        <span className="absolute inset-0 animate-spin rounded-full border-[3px] border-transparent border-t-brand-500" />
      </span>
      {label && <span className="font-medium">{label}</span>}
    </div>
  )
}
