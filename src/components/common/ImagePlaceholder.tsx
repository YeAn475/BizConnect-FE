import { ImageOff } from 'lucide-react'

/** 이미지가 없을 때 자리 표시 */
export function ImagePlaceholder({ label = '이미지 없음' }: { label?: string }) {
  return (
    <span className="flex flex-col items-center gap-1.5 text-slate-400">
      <ImageOff className="h-6 w-6 text-slate-300" strokeWidth={1.75} />
      <span className="text-xs font-medium">{label}</span>
    </span>
  )
}
