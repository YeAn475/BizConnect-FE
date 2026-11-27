/**
 * 회원가입 직후 배정되는 기본 회사 번호 (UserServiceImpl.signup → companyRepository.findById(1)).
 * 이 회사에 있으면 아직 실제 회사에 소속되지 않은 상태로 보고 가입 안내를 보여준다.
 */
export const DEFAULT_COMPANY_NO = 1

export function isUnaffiliated(companyNo: number | null | undefined) {
  return companyNo == null || companyNo === DEFAULT_COMPANY_NO
}
