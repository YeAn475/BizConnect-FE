import { client } from './client'
import type { PageParams } from '@/types/common'
import type { MessageHistoryItem } from '@/types/chat'

export const chatApi = {
  // 채팅방의 마지막 메시지까지 읽음 처리
  markRead: (chatroomNo: number) => client.put(`/chat/${chatroomNo}/read`).then(() => undefined),
  // 참여 중인 모든 채팅방의 안 읽은 메시지 합계
  unreadCount: () => client.get<{ count: number }>('/chat/unread-count').then((r) => r.data.count),
  history: (chatroomNo: number, params: PageParams) =>
    client
      .get<MessageHistoryItem[]>(`/chat/${chatroomNo}/messages`, { params })
      .then((r) => r.data),
}
