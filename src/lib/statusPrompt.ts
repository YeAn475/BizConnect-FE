import { toDateKey } from '@/lib/date'

/** 오늘 이미 출근 상태 질문에 답했는지 기록 (사용자번호:날짜) */
export const STATUS_ASKED_KEY = 'bizconnect-status-asked'

export function statusAskedToken(userNo: number) {
  return `${userNo}:${toDateKey(new Date())}`
}

/** 로그인할 때마다 다시 묻도록 기록을 지운다 */
export function resetStatusPrompt() {
  localStorage.removeItem(STATUS_ASKED_KEY)
}
