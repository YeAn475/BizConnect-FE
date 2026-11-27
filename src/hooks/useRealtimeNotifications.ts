import { useEffect } from 'react'
import { toast } from 'sonner'
import type { IMessage } from '@stomp/stompjs'
import { createStompClient } from '@/ws/stompClient'
import { useAuthStore } from '@/stores/useAuthStore'
import { useUnreadStore } from '@/stores/useUnreadStore'

/** 채팅 화면(ChatLayout)이 듣는 이벤트: 방 목록/안 읽음 수가 바뀌었을 때 */
export const CHAT_CHANGED_EVENT = 'bizconnect:chat-changed'

interface AlarmPush {
  alarmNo: number
  title: string
  alarmType: string
}

interface ChatPush {
  type: 'MESSAGE' | 'ROOMS_CHANGED'
  chatroomNo?: number
}

/**
 * 앱 전역 실시간 연결 (로그인 상태에서 1개).
 * - /user/queue/alarms: 새 알림 → 토스트 + 배지 갱신
 * - /user/queue/chat:   새 메시지·방 목록 변경 → 배지 갱신 + 채팅 화면에 이벤트 전달
 * 서버는 트랜잭션 커밋 후에 보내므로 받은 즉시 다시 조회해도 데이터가 있음.
 * 폴링(AppShell)은 연결이 끊겼을 때를 대비한 안전망으로 남겨둠.
 */
export function useRealtimeNotifications() {
  const loggedIn = useAuthStore((s) => Boolean(s.accessToken))

  useEffect(() => {
    if (!loggedIn) return
    const client = createStompClient()
    const refresh = () => useUnreadStore.getState().refresh()

    client.onConnect = () => {
      client.subscribe('/user/queue/alarms', (msg: IMessage) => {
        const alarm: AlarmPush = JSON.parse(msg.body)
        toast.info(alarm.title, { description: '알림함에서 확인하세요.' })
        refresh()
      })
      client.subscribe('/user/queue/chat', (msg: IMessage) => {
        const push: ChatPush = JSON.parse(msg.body)
        refresh()
        window.dispatchEvent(new CustomEvent<ChatPush>(CHAT_CHANGED_EVENT, { detail: push }))
      })
      // 끊겼다 다시 연결되면 그 사이 놓친 변경을 반영
      refresh()
    }
    client.activate()

    return () => {
      client.deactivate()
    }
  }, [loggedIn])
}
