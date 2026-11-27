import { create } from 'zustand'
import { alarmApi } from '@/api/alarmApi'
import { chatApi } from '@/api/chatApi'

interface UnreadState {
  alarmCount: number
  chatCount: number
  /** 서버에서 안 읽은 알림/채팅 개수를 다시 받아온다. 읽음 처리 직후 등에서 호출. */
  refresh: () => Promise<void>
  reset: () => void
}

export const useUnreadStore = create<UnreadState>()((set) => ({
  alarmCount: 0,
  chatCount: 0,
  refresh: async () => {
    const [alarm, chat] = await Promise.allSettled([alarmApi.unreadCount(), chatApi.unreadCount()])
    set((prev) => ({
      alarmCount: alarm.status === 'fulfilled' ? alarm.value : prev.alarmCount,
      chatCount: chat.status === 'fulfilled' ? chat.value : prev.chatCount,
    }))
  },
  reset: () => set({ alarmCount: 0, chatCount: 0 }),
}))
