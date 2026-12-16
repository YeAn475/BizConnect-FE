// 회사 공유 캘린더 일정 (근무 상태/근태는 일정이 아니라 사용자 상태로 관리 → types/user.ts)
export interface Schedule {
  scheduleNo: number
  userNo: number
  author: string
  title: string
  content: string
  startedAt: string
  endedAt: string
  createdAt: string
  updatedAt: string
  isMine: boolean
}

export interface ScheduleInput {
  title: string
  content: string
  startedAt: string
  endedAt: string
}
