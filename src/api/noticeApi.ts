import { client } from './client'
import type { MessageResponse, PageParams } from '@/types/common'
import type { Notice, NoticeInput } from '@/types/notice'

export const noticeApi = {
  list: (params: PageParams) => client.get<Notice[]>('/notice', { params }).then((r) => r.data),
  // 상세 조회 시 서버에서 조회수가 1 증가함
  get: (noticeNo: number) => client.get<Notice>(`/notice/${noticeNo}`).then((r) => r.data),
  create: (input: NoticeInput) => client.post<Notice>('/notice', input).then((r) => r.data),
  update: (noticeNo: number, input: NoticeInput) => client.put<Notice>(`/notice/${noticeNo}`, input).then((r) => r.data),
  remove: (noticeNo: number) => client.delete<MessageResponse>(`/notice/${noticeNo}`).then((r) => r.data),
}
