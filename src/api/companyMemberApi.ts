import { client } from './client'
import type { MessageResponse } from '@/types/common'
import type { CompanyJoinRequest, CompanyMember } from '@/types/companyMember'

export const companyMemberApi = {
  // 회사 가입 요청
  requestJoin: (companyNo: number) =>
    client.post<CompanyJoinRequest>(`/company/${companyNo}/join`).then((r) => r.data),
  // 우리 회사로 온 대기 중 요청 (회사 관리 권한자)
  pendingJoinRequests: () => client.get<CompanyJoinRequest[]>('/company/join-requests').then((r) => r.data),
  myJoinRequests: () => client.get<CompanyJoinRequest[]>('/company/join-requests/me').then((r) => r.data),
  approveJoin: (requestNo: number) =>
    client.put<CompanyJoinRequest>(`/company/join-requests/${requestNo}/approve`).then((r) => r.data),
  rejectJoin: (requestNo: number) =>
    client.put<CompanyJoinRequest>(`/company/join-requests/${requestNo}/reject`).then((r) => r.data),
  cancelJoin: (requestNo: number) =>
    client.delete<MessageResponse>(`/company/join-requests/${requestNo}`).then((r) => r.data),

  // 구성원
  members: () => client.get<CompanyMember[]>('/company/members').then((r) => r.data),
  // 관리자 비밀번호 초기화 → 임시 비밀번호 (다시 조회 불가)
  resetPassword: (userNo: number) =>
    client.put<{ tempPassword: string; message: string }>(`/user/${userNo}/password/reset`).then((r) => r.data),
}
