import { client } from './client'
import type { ChatroomListItem } from '@/types/chat'
import type { MessageResponse, PageParams } from '@/types/common'

export const chatroomApi = {
  create: (name: string, inviteeUserNos: number[] = []) =>
    client
      .post<{ chatroomNo: number; name: string; createdByName: string; createdAt: string; message: string }>(
        '/chatroom',
        { name, inviteeUserNos },
      )
      .then((r) => r.data),
  // 친구와의 1:1 대화방: 이미 있으면 기존 방, 없으면 새로 생성
  openDirect: (targetUserNo: number) =>
    client
      .post<{ chatroomNo: number; name: string; createdByName: string; createdAt: string; message: string }>(
        `/chatroom/direct/${targetUserNo}`,
      )
      .then((r) => r.data),
  // 기존 방에 초대 (참여자만 가능)
  invite: (chatroomNo: number, userNos: number[]) =>
    client
      .post<{ invited: number; message: string }>(`/chatroom/${chatroomNo}/invite`, { userNos })
      .then((r) => r.data),
  rename: (chatroomNo: number, name: string) =>
    client
      .put<{ chatroomNo: number; name: string; message: string }>(`/chatroom/${chatroomNo}`, { name })
      .then((r) => r.data),
  remove: (chatroomNo: number) =>
    client.delete<MessageResponse>(`/chatroom/${chatroomNo}`).then((r) => r.data),
  join: (chatroomNo: number) =>
    client.post<MessageResponse>(`/chatroom/${chatroomNo}/join`).then((r) => r.data),
  leave: (chatroomNo: number) =>
    client.delete<MessageResponse>(`/chatroom/${chatroomNo}/leave`).then((r) => r.data),
  list: (params: PageParams) => client.get<ChatroomListItem[]>('/chatroom', { params }).then((r) => r.data),
  joined: (params: PageParams) =>
    client.get<ChatroomListItem[]>('/chatroom/joined', { params }).then((r) => r.data),
  created: (params: PageParams) =>
    client.get<ChatroomListItem[]>('/chatroom/created', { params }).then((r) => r.data),
}
