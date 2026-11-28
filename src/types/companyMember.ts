export type ApprovalStatus = 'PENDING' | 'APPROVED' | 'REJECTED'

export const APPROVAL_STATUS_LABEL: Record<ApprovalStatus, string> = {
  PENDING: '대기중',
  APPROVED: '승인됨',
  REJECTED: '거절됨',
}

export interface CompanyJoinRequest {
  requestNo: number
  userNo: number
  userName: string
  userEmail: string
  companyNo: number
  companyName: string | null
  status: ApprovalStatus
  createdAt: string | null
}

export interface CompanyMember {
  userNo: number
  name: string
  email: string
  positionName: string | null
  roleNo: number
  roleName: string
  userStatus: string | null
  imageUrl: string | null
}

export interface CompanyConnection {
  connectionNo: number
  buyerCompanyNo: number
  buyerCompanyName: string
  supplierCompanyNo: number
  supplierCompanyName: string
  requestedByName: string | null
  status: ApprovalStatus
  createdAt: string
  updatedAt: string
}
