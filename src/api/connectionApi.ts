import { client } from './client'
import type { MessageResponse } from '@/types/common'
import type { CompanyConnection } from '@/types/companyMember'

export const connectionApi = {
  // 구매사 → 공급사 거래 요청
  request: (supplierCompanyNo: number) =>
    client.post<CompanyConnection>('/connection', { supplierCompanyNo }).then((r) => r.data),
  // 공급사 입장: 받은 요청 + 거래 중인 구매사
  received: () => client.get<CompanyConnection[]>('/connection/received').then((r) => r.data),
  // 구매사 입장: 보낸 요청 + 거래 중인 공급사
  sent: () => client.get<CompanyConnection[]>('/connection/sent').then((r) => r.data),
  approve: (connectionNo: number) =>
    client.put<CompanyConnection>(`/connection/${connectionNo}/approve`).then((r) => r.data),
  reject: (connectionNo: number) =>
    client.put<CompanyConnection>(`/connection/${connectionNo}/reject`).then((r) => r.data),
  cancel: (connectionNo: number) => client.delete<MessageResponse>(`/connection/${connectionNo}`).then((r) => r.data),
}
