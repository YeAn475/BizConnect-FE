const MAX_BADGE_COUNT = 999

/** 0 이하면 null, 999를 넘으면 "999+" */
export function formatBadgeCount(count: number): string | null {
  if (!count || count <= 0) return null
  return count > MAX_BADGE_COUNT ? `${MAX_BADGE_COUNT}+` : String(count)
}
