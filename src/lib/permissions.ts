import { useAuthStore } from '@/stores/useAuthStore'

/**
 * 백엔드 role 테이블의 role_no 값.
 * 백엔드 서비스의 권한 체크가 role_no 기준이라 프론트도 같은 숫자로 판단한다.
 */
export const ROLE = {
  USER: 1, // 일반
  COMPANY_ADMIN: 2, // 회사관리자
  OPERATION_ADMIN: 3, // 운영관리자
  DEV_ADMIN: 4, // 개발관리자
} as const

/**
 * 기능별 허용 role. 백엔드 체크와 반드시 같게 유지할 것.
 * (UI에서 숨기거나 비활성화하는 용도일 뿐, 실제 차단은 백엔드가 한다)
 */
const RULES = {
  // CompanyAlarmServiceImpl.approveAlarm / rejectAlarm
  approveCompanyRequest: [ROLE.COMPANY_ADMIN, ROLE.OPERATION_ADMIN, ROLE.DEV_ADMIN],
  // CompanyServiceImpl.updateCompany
  editCompany: [ROLE.COMPANY_ADMIN],
  // CompanyServiceImpl.createCompanyAccount / createCompanyRegistration
  registerCompanyDocs: [ROLE.COMPANY_ADMIN, ROLE.OPERATION_ADMIN, ROLE.DEV_ADMIN],
  // ProductServiceImpl.createProduct
  createProduct: [ROLE.OPERATION_ADMIN, ROLE.DEV_ADMIN],
  // ProductServiceImpl.updateProduct / deleteProduct (+ 우리 회사 상품)
  editProduct: [ROLE.OPERATION_ADMIN, ROLE.DEV_ADMIN],
  // AdminCartServiceImpl (거래처 배정 전체)
  manageAssignments: [ROLE.OPERATION_ADMIN],
  // CompanyMemberServiceImpl(가입 요청 처리·비밀번호 초기화), ConnectionServiceImpl(거래처 요청·수락)
  manageCompany: [ROLE.COMPANY_ADMIN, ROLE.OPERATION_ADMIN, ROLE.DEV_ADMIN],
  // ScheduleServiceImpl.delete (같은 회사 다른 사람 일정 삭제)
  deleteCompanySchedule: [ROLE.COMPANY_ADMIN],
  // NoticeServiceImpl (공지 작성·수정·삭제)
  manageNotice: [ROLE.OPERATION_ADMIN, ROLE.DEV_ADMIN],
  // InquiryServiceImpl.answer (문의 답변, 전체 문의 조회)
  answerInquiry: [ROLE.OPERATION_ADMIN, ROLE.DEV_ADMIN],
} satisfies Record<string, readonly number[]>

export type Permission = keyof typeof RULES

export function hasPermission(roleNo: number | undefined | null, permission: Permission): boolean {
  // 프로필을 아직 못 불러왔거나(구버전 저장값에 roleNo 없음) 알 수 없으면 권한 없음으로 처리
  if (roleNo == null) return false
  return (RULES[permission] as readonly number[]).includes(roleNo)
}

export function usePermission(permission: Permission): boolean {
  const roleNo = useAuthStore((s) => s.user?.roleNo)
  return hasPermission(roleNo, permission)
}
