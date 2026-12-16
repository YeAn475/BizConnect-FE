export type FriendRequestStatus = 'PENDING' | 'ACCEPTED' | 'REJECTED'

export interface UserSearchResult {
  userNo: number
  name: string
  email: string
  companyName: string | null
  imageUrl: string | null
  isOpen: boolean
}

export interface FriendRequestListItem {
  requestNo: number
  userNo: number
  name: string
  companyName: string | null
  imageUrl: string | null
  status: FriendRequestStatus
  createdAt: string
}

export interface FriendListItem {
  userNo: number
  name: string
  companyName: string | null
  imageUrl: string | null
  friendSince: string
  // 근무 상태 이름 (근무중/퇴근/휴가/병가/퇴사)
  userStatus: string | null
}

export interface FriendDetail {
  userNo: number
  name: string
  email: string
  phoneNumber: string
  companyName: string | null
  imageUrl: string | null
  friendSince: string
  message: string | null
}
