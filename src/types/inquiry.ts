// DB enum('PENDING','ANSWERED','CLOSED')과 동일
export type InquiryStatus = 'PENDING' | 'ANSWERED' | 'CLOSED'

export const INQUIRY_STATUS_LABEL: Record<InquiryStatus, string> = {
  PENDING: '답변 대기',
  ANSWERED: '답변 완료',
  CLOSED: '종료',
}

export interface InquiryCategory {
  categoryNo: number
  name: string
}

export interface Inquiry {
  inquiryNo: number
  companyName: string | null
  userNo: number
  author: string
  categoryNo: number
  categoryName: string
  title: string
  content: string
  status: InquiryStatus
  answer: string | null
  answeredBy: string | null
  answeredAt: string | null
  createdAt: string
  updatedAt: string
  isMine: boolean
}

export interface InquiryInput {
  categoryNo: number
  title: string
  content: string
}
