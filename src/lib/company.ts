/**
 * 회사 소속 여부. 백엔드 user.company_no 가 NULL 이면 "회사 소속 없음"
 * (회원가입 직후, 운영·개발관리자). 회사 가입·신규 회사 등록이 승인되면 배정된다.
 */
export function isUnaffiliated(companyNo: number | null | undefined) {
  return companyNo == null
}

/** 화면 표시용 회사 이름 (소속이 없으면 "소속 없음") */
export function companyLabel(companyName: string | null | undefined) {
  return companyName || '소속 없음'
}
