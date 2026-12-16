import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { useAuthStore } from '@/stores/useAuthStore'
import { isUnaffiliated } from '@/lib/company'
import { EmptyState } from '@/components/common/EmptyState'
import { Button } from '@/components/common/Button'

/** 회사 업무 화면 가드: "회사 소속 아님"이면 안내만 보여줌 (메뉴는 비활성화, URL 직접 접근 대비) */
export function RequireCompany({ children }: { children: ReactNode }) {
  const companyNo = useAuthStore((s) => s.user?.companyNo)
  if (isUnaffiliated(companyNo)) {
    return (
      <EmptyState
        title="회사에 소속된 뒤 이용할 수 있어요."
        description="회사 찾기에서 우리 회사에 가입을 요청하거나, 목록에 없으면 신규 회사 등록을 요청하세요."
        action={
          <Link to="/company/directory">
            <Button>회사 찾기</Button>
          </Link>
        }
      />
    )
  }
  return <>{children}</>
}
