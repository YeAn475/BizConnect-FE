import { client } from './client'
import type { MessageResponse, PageParams } from '@/types/common'
import type { Inquiry, InquiryCategory, InquiryInput, InquiryStatus } from '@/types/inquiry'

export const inquiryApi = {
  categories: () => client.get<InquiryCategory[]>('/inquiry/categories').then((r) => r.data),
  // 운영관리자는 전체, 그 외에는 우리 회사 문의
  list: (params: PageParams & { status?: InquiryStatus }) =>
    client.get<Inquiry[]>('/inquiry', { params }).then((r) => r.data),
  get: (inquiryNo: number) => client.get<Inquiry>(`/inquiry/${inquiryNo}`).then((r) => r.data),
  create: (input: InquiryInput) => client.post<Inquiry>('/inquiry', input).then((r) => r.data),
  answer: (inquiryNo: number, answer: string) =>
    client.put<Inquiry>(`/inquiry/${inquiryNo}/answer`, { answer }).then((r) => r.data),
  close: (inquiryNo: number) => client.put<Inquiry>(`/inquiry/${inquiryNo}/close`).then((r) => r.data),
  // 본인 문의, 답변 대기 상태일 때만
  remove: (inquiryNo: number) => client.delete<MessageResponse>(`/inquiry/${inquiryNo}`).then((r) => r.data),
}
