// 근무 상태(user_status.name)별 점 색상. 새 상태를 DB에 추가하면 여기에도 색을 지정 (없으면 회색)
const STATUS_DOT: Record<string, string> = {
  근무중: 'bg-emerald-500',
  퇴근: 'bg-slate-400',
  휴가: 'bg-violet-500',
  병가: 'bg-rose-500',
  퇴사: 'bg-slate-300',
}

export function userStatusDotClass(status: string | null | undefined): string {
  return (status && STATUS_DOT[status]) || 'bg-slate-300'
}
