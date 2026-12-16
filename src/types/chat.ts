export type ChatroomStatus = 'ACTIVE' | 'CLOSE' | 'DELETED'
// DIRECT: 1:1 대화방 (초대·이름 변경 불가) / GROUP: 단체방
export type ChatroomType = 'DIRECT' | 'GROUP'

export interface ChatroomListItem {
  chatroomNo: number
  name: string
  createdByName: string
  // 방장 userNo (방장만 이름 변경·삭제 가능)
  createdByUserNo: number
  status: ChatroomStatus
  type: ChatroomType
  createdAt: string
  // Backend field is `boolean isJoined` but Lombok/Jackson serialize a boolean
  // getter isXxx() by stripping the "is" prefix, so the JSON key is "joined".
  joined: boolean
  members: ChatroomMember[]
  // 안 읽은 메시지 수 (내가 보낸 메시지 제외)
  unreadCount: number
}

export interface ChatroomMember {
  userNo: number
  name: string
  imageUrl: string | null
  userStatus: string | null
}

export interface MessageHistoryItem {
  messageNo: number
  userNo: number
  userName: string
  content: string
  createdAt: string
}

export interface LiveChatMessage {
  messageNo: number
  chatroomNo: number
  userNo: number
  userName: string
  content: string
  createdAt: string
}
