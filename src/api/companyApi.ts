import { client } from './client'
import type { MessageResponse, PageParams } from '@/types/common'
import type {
  AccountRegisterResponse,
  CompanyDetail,
  CompanyListItem,
  CompanyRequestInput,
  CompanyUpdateInput,
  CompanyUpdateResponse,
} from '@/types/company'

export const companyApi = {
  me: () => client.get<CompanyDetail>('/company/me').then((r) => r.data),
  list: (params: PageParams) => client.get<CompanyListItem[]>('/company/list', { params }).then((r) => r.data),
  requestNewCompany: (payload: CompanyRequestInput) =>
    client.post<MessageResponse>('/company/request', null, { params: payload }).then((r) => r.data),
  update: (payload: CompanyUpdateInput) =>
    // 백엔드가 @ParameterObject(쿼리 파라미터)로 받으므로 JSON body가 아니라 params로 보내야 함
    client.patch<CompanyUpdateResponse>('/company/', null, { params: payload }).then((r) => r.data),
  registerAccount: (number: string) =>
    client.post<AccountRegisterResponse>('/company/account', null, { params: { number } }).then((r) => r.data),
  registerBusinessRegistration: (number: string) =>
    client.post<AccountRegisterResponse>('/company/registration', null, { params: { number } }).then((r) => r.data),
}
