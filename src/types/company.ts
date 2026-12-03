export interface CompanyListItem {
  companyNo: number
  companyName: string
  affiliationName: string
  branchName: string
  address: string
  phoneNumber: string
}

export interface CompanyRequestInput {
  companyName: string
  affiliationName: string
  branchName: string
  address: string
  phoneNumber: string
  content: string
}

export interface CompanyUpdateInput {
  companyName: string
  branchName: string
  affiliationName: string
  companyAddress: string
  companyPhone: string
}

export interface CompanyUpdateResponse {
  message: string
  companyName: string
  branchName: string
  affiliationName: string
  address: string
  phoneNumber: string
  createdAt: string
  updatedAt: string
}

export interface AccountRegisterResponse {
  // 백엔드 필드명은 `Companyname`이지만 getter(getCompanyname) 기준으로 "companyname"으로 직렬화됨
  companyname: string
  number: string
}

export interface CompanyNumberItem {
  id: number
  number: string
  createdAt: string | null
}

/** GET /company/me — 우리 회사 상세 */
export interface CompanyDetail {
  companyNo: number
  companyName: string
  affiliationName: string | null
  branchName: string | null
  address: string
  phoneNumber: string
  accounts: CompanyNumberItem[]
  registrations: CompanyNumberItem[]
}
