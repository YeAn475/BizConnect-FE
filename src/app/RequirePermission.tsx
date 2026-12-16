import type { ReactNode } from 'react'
import { usePermission, type Permission } from '@/lib/permissions'
import { EmptyState } from '@/components/common/EmptyState'

/** 메뉴/버튼은 숨겨두지만, URL로 직접 들어온 경우를 위한 페이지 단위 가드 */
export function RequirePermission({ permission, children }: { permission: Permission; children: ReactNode }) {
  const allowed = usePermission(permission)
  if (!allowed) return <EmptyState title="접근 권한이 없습니다." description="이 기능은 관리자만 사용할 수 있습니다." />
  return <>{children}</>
}
