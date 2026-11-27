import { client } from './client'
import type { MessageResponse } from '@/types/common'
import type { Schedule, ScheduleInput } from '@/types/schedule'

export interface ScheduleRangeParams {
  from: string // ISO local datetime, e.g. 2026-11-01T00:00:00
  to: string
  userNo?: number
}

export const scheduleApi = {
  // [from, to) 기간과 겹치는 우리 회사 일정 (최대 62일)
  list: (params: ScheduleRangeParams) => client.get<Schedule[]>('/schedule', { params }).then((r) => r.data),
  get: (scheduleNo: number) => client.get<Schedule>(`/schedule/${scheduleNo}`).then((r) => r.data),
  create: (input: ScheduleInput) => client.post<Schedule>('/schedule', input).then((r) => r.data),
  update: (scheduleNo: number, input: ScheduleInput) =>
    client.put<Schedule>(`/schedule/${scheduleNo}`, input).then((r) => r.data),
  remove: (scheduleNo: number) => client.delete<MessageResponse>(`/schedule/${scheduleNo}`).then((r) => r.data),
}
