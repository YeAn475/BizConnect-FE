import type { ChatroomListItem } from '@/types/chat'

/**
 * 채팅방 표시 이름.
 * 1:1 대화방(type=DIRECT)은 상대방 이름을 보여준다.
 * (방 이름은 생성 시 상대방 이름으로 저장되기 때문에 그대로 보여주면 상대방 쪽에서는 자기 이름이 보임)
 */
export function getChatroomDisplayName(room: ChatroomListItem, myUserNo: number | undefined): string {
  if (room.type === 'DIRECT' && myUserNo != null) {
    const other = (room.members ?? []).find((m) => m.userNo !== myUserNo)
    if (other) return other.name
  }
  return room.name
}

export function isDirectRoomWith(room: ChatroomListItem, friendUserNo: number) {
  return room.type === 'DIRECT' && (room.members ?? []).some((m) => m.userNo === friendUserNo)
}
