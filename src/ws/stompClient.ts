import { Client } from '@stomp/stompjs'
import SockJS from 'sockjs-client'
import { useAuthStore } from '@/stores/useAuthStore'
import { refreshAccessToken } from '@/api/client'

export function createStompClient(): Client {
  const client = new Client({
    webSocketFactory: () => new SockJS('/ws'),
    reconnectDelay: 5000,
    // Re-read the token on every (re)connect attempt rather than capturing it once,
    // since the access token can change (refresh) across the socket's lifetime.
    beforeConnect: () => {
      const token = useAuthStore.getState().accessToken
      client.connectHeaders = token ? { Authorization: `Bearer ${token}` } : {}
    },
  })

  // 서버(WebSocketAuthChannelInterceptor)는 CONNECT 시 토큰이 만료/무효면 ERROR 프레임을 보내고 끊는다.
  // 이때 같은 토큰으로 계속 재연결하면 영원히 실패하므로, 연결 전 에러라면 토큰을 재발급받아
  // 다음 재연결(reconnectDelay 후 beforeConnect)에서 새 토큰을 쓰도록 한다.
  client.onStompError = (frame) => {
    console.warn('[stomp] error frame', frame.headers.message)
    // connected=false 인 상태에서 받은 ERROR = CONNECT 거부(인증 실패)
    if (!client.connected) {
      refreshAccessToken().catch(() => {
        // refresh 실패 = 로그인 만료. 더 이상 재연결 시도하지 않음.
        client.deactivate()
      })
    }
  }

  return client
}

export function sendChatMessage(client: Client, chatroomNo: number, content: string) {
  client.publish({
    destination: '/app/chat.send',
    body: JSON.stringify({ chatroomNo, content }),
  })
}
