import { type FormEvent, useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { useNavigate, useOutletContext, useParams } from 'react-router-dom'
import { toast } from 'sonner'
import type { IMessage } from '@stomp/stompjs'
import { LogOut, MoreVertical, Send } from 'lucide-react'
import { chatApi } from '@/api/chatApi'
import { chatroomApi } from '@/api/chatroomApi'
import { createStompClient, sendChatMessage } from '@/ws/stompClient'
import type { LiveChatMessage, MessageHistoryItem } from '@/types/chat'
import { useAuthStore } from '@/stores/useAuthStore'
import { useUnreadStore } from '@/stores/useUnreadStore'
import { Button } from '@/components/common/Button'
import { Spinner } from '@/components/common/Spinner'
import { formatDateTime } from '@/lib/date'
import { getErrorMessage } from '@/lib/errorMessage'
import type { ChatOutletContext } from './ChatLayout'
import { getChatroomDisplayName } from './chatroomName'
import { InviteModal } from './InviteModal'
import { Modal } from '@/components/common/Modal'
import { Input } from '@/components/common/Input'
import { ConfirmDialog } from '@/components/common/ConfirmDialog'
import { UserStatusBadge } from '@/components/common/UserStatusBadge'

// 서버는 page 0 = 최신 50개, page 1 = 그 이전 50개 ... 순으로 내려줌
const HISTORY_PAGE_SIZE = 50

type DisplayMessage = MessageHistoryItem | LiveChatMessage

// messageNo 기준으로 중복 제거 + 정렬 (히스토리 로딩 중 도착한 실시간 메시지와 합치기 위함)
function mergeMessages(a: DisplayMessage[], b: DisplayMessage[]): DisplayMessage[] {
  const byNo = new Map<number, DisplayMessage>()
  for (const m of [...a, ...b]) byNo.set(m.messageNo, m)
  return Array.from(byNo.values()).sort((x, y) => x.messageNo - y.messageNo)
}

export function ChatroomDetailPage() {
  const { chatroomNo } = useParams<{ chatroomNo: string }>()
  const navigate = useNavigate()
  const currentUser = useAuthStore((s) => s.user)
  const { rooms, reloadRooms, friends } = useOutletContext<ChatOutletContext>()
  const room = rooms.find((r) => r.chatroomNo === Number(chatroomNo))
  const roomName = room ? getChatroomDisplayName(room, currentUser?.userNo) : null
  const [messages, setMessages] = useState<DisplayMessage[]>([])
  const [loading, setLoading] = useState(true)
  const [input, setInput] = useState('')
  const [connected, setConnected] = useState(false)
  const bottomRef = useRef<HTMLDivElement>(null)
  const scrollRef = useRef<HTMLDivElement>(null)

  // 이전 메시지 더보기
  const [historyPage, setHistoryPage] = useState(0)
  const [hasOlder, setHasOlder] = useState(false)
  const [loadingOlder, setLoadingOlder] = useState(false)
  // 이전 메시지를 앞에 붙일 때 스크롤 위치 유지용 (붙이기 전 전체 높이)
  const prependAnchorRef = useRef<number | null>(null)
  const lastMessageNoRef = useRef<number | null>(null)

  // 방 메뉴
  const [menuOpen, setMenuOpen] = useState(false)
  const [inviteOpen, setInviteOpen] = useState(false)
  const [renameOpen, setRenameOpen] = useState(false)
  const [renameValue, setRenameValue] = useState('')
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false)
  const [roomBusy, setRoomBusy] = useState(false)
  const isOwner = room != null && currentUser?.userNo === room.createdByUserNo
  // 1:1 대화방은 초대·이름 변경 불가 (서버와 같은 규칙). 삭제는 방장 메뉴 대신 '나가기' 사용
  const isDirect = room?.type === 'DIRECT'
  const members = room?.members ?? []

  // 이 방을 보고 있는 동안에는 메시지를 읽은 것으로 처리하고, 목록/사이드바 배지를 갱신한다.
  // reloadRooms는 렌더마다 새 함수라서 ref로 최신 값을 참조 (effect 재실행 방지)
  const reloadRoomsRef = useRef(reloadRooms)
  useEffect(() => {
    reloadRoomsRef.current = reloadRooms
  })
  const markRead = useCallback((roomNo: number) => {
    chatApi
      .markRead(roomNo)
      .then(() => {
        reloadRoomsRef.current()
        useUnreadStore.getState().refresh()
      })
      .catch(() => {
        // 읽음 처리 실패는 배지만 늦게 사라질 뿐이라 사용자에게 알리지 않음
      })
  }, [])
  const clientRef = useRef<ReturnType<typeof createStompClient> | null>(null)

  useEffect(() => {
    if (!chatroomNo) return
    let cancelled = false
    function load() {
      setMessages([])
      setHistoryPage(0)
      setHasOlder(false)
      lastMessageNoRef.current = null
      setLoading(true)
      chatApi
        .history(Number(chatroomNo), { page: 0, size: HISTORY_PAGE_SIZE })
        .then((history) => {
          // 덮어쓰지 않고 합친다: 히스토리 응답 전에 소켓으로 들어온 메시지가 사라지지 않도록
          if (!cancelled) {
            setMessages((prev) => mergeMessages(history, prev))
            setHasOlder(history.length === HISTORY_PAGE_SIZE)
          }
          // 방에 들어오면 읽음 처리
          markRead(Number(chatroomNo))
        })
        .catch((error) => toast.error(getErrorMessage(error)))
        .finally(() => {
          if (!cancelled) setLoading(false)
        })
    }
    load()
    return () => {
      cancelled = true
    }
  }, [chatroomNo, markRead])

  useEffect(() => {
    if (!chatroomNo) return
    const client = createStompClient()
    clientRef.current = client

    client.onConnect = () => {
      setConnected(true)
      client.subscribe(`/topic/chatroom/${chatroomNo}`, (msg: IMessage) => {
        const body: LiveChatMessage = JSON.parse(msg.body)
        setMessages((prev) => mergeMessages(prev, [body]))
        // 보고 있는 방에 온 메시지는 바로 읽음 처리 (내가 보낸 건 서버에서 이미 처리됨)
        if (body.userNo !== useAuthStore.getState().user?.userNo) markRead(Number(chatroomNo))
      })
      client.subscribe('/user/queue/errors', (msg: IMessage) => toast.error(msg.body))
    }
    // onDisconnect는 정상 DISCONNECT 때만 호출되므로, 네트워크 끊김/서버 재시작은 onWebSocketClose로 감지
    client.onDisconnect = () => setConnected(false)
    client.onWebSocketClose = () => setConnected(false)
    client.activate()

    return () => {
      client.deactivate()
    }
  }, [chatroomNo, markRead])

  // 스크롤: 이전 메시지를 앞에 붙였으면 보던 위치 유지, 새 메시지가 끝에 붙었으면 맨 아래로
  useLayoutEffect(() => {
    const container = scrollRef.current
    if (prependAnchorRef.current != null && container) {
      container.scrollTop = container.scrollHeight - prependAnchorRef.current
      prependAnchorRef.current = null
      return
    }
    const last = messages[messages.length - 1]?.messageNo ?? null
    if (last !== lastMessageNoRef.current) {
      const firstLoad = lastMessageNoRef.current == null
      lastMessageNoRef.current = last
      bottomRef.current?.scrollIntoView({ behavior: firstLoad ? 'auto' : 'smooth' })
    }
  }, [messages])

  async function handleLoadOlder() {
    if (!chatroomNo || loadingOlder) return
    setLoadingOlder(true)
    try {
      const nextPage = historyPage + 1
      const older = await chatApi.history(Number(chatroomNo), { page: nextPage, size: HISTORY_PAGE_SIZE })
      prependAnchorRef.current = scrollRef.current?.scrollHeight ?? null
      setMessages((prev) => mergeMessages(older, prev))
      setHistoryPage(nextPage)
      setHasOlder(older.length === HISTORY_PAGE_SIZE)
    } catch (error) {
      toast.error(getErrorMessage(error))
    } finally {
      setLoadingOlder(false)
    }
  }

  async function handleRename(e: FormEvent) {
    e.preventDefault()
    if (!chatroomNo || !renameValue.trim()) return
    setRoomBusy(true)
    try {
      await chatroomApi.rename(Number(chatroomNo), renameValue.trim())
      toast.success('채팅방 이름을 변경했습니다.')
      setRenameOpen(false)
      reloadRooms()
    } catch (error) {
      toast.error(getErrorMessage(error))
    } finally {
      setRoomBusy(false)
    }
  }

  async function handleDeleteRoom() {
    if (!chatroomNo) return
    setRoomBusy(true)
    try {
      await chatroomApi.remove(Number(chatroomNo))
      toast.success('채팅방을 삭제했습니다.')
      reloadRooms()
      navigate('/chat', { replace: true })
    } catch (error) {
      toast.error(getErrorMessage(error))
    } finally {
      setRoomBusy(false)
    }
  }

  function handleSend(e: FormEvent) {
    e.preventDefault()
    if (!input.trim() || !clientRef.current?.connected || !chatroomNo) return
    sendChatMessage(clientRef.current, Number(chatroomNo), input.trim())
    setInput('')
  }

  async function handleLeave() {
    if (!chatroomNo) return
    try {
      await chatroomApi.leave(Number(chatroomNo))
      reloadRooms()
      navigate('/chat', { replace: true })
    } catch (error) {
      toast.error(getErrorMessage(error))
    }
  }

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between border-b border-slate-200/80 bg-white px-6 py-3.5">
        <div className="min-w-0">
          <p className="truncate text-[15px] font-bold tracking-tight text-slate-900">
            {roomName ?? `채팅방 #${chatroomNo}`}
          </p>
          <p className="flex flex-wrap items-center gap-x-2 text-xs text-slate-400">
            <span>{connected ? '실시간 연결됨' : '연결 중...'}</span>
            {members.length > 0 && (
              <span
                className="flex items-center gap-1.5"
                title={members.map((m) => `${m.name}(${m.userStatus ?? '-'})`).join(', ')}
              >
                · 참여자 {members.length}명
                {members.slice(0, 5).map((m) => (
                  <UserStatusBadge key={m.userNo} status={m.userStatus} compact />
                ))}
              </span>
            )}
          </p>
        </div>
        <div className="relative flex items-center gap-1">
          <Button variant="ghost" size="sm" onClick={handleLeave}>
            <LogOut className="h-3.5 w-3.5" strokeWidth={2} />
            나가기
          </Button>
          {!isDirect && (
            <>
              <button
                onClick={() => setMenuOpen((v) => !v)}
                aria-label="채팅방 메뉴"
                className="rounded p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
              >
                <MoreVertical className="h-4 w-4" strokeWidth={2} />
              </button>
              {menuOpen && (
                <>
                  <button
                    aria-label="닫기"
                    className="fixed inset-0 z-40 cursor-default"
                    onClick={() => setMenuOpen(false)}
                  />
                  <div className="absolute right-0 top-full z-50 mt-1 w-36 rounded-lg border border-slate-200 bg-white py-1 shadow-pop">
                    {!isDirect && (
                      <button
                        onClick={() => {
                          setMenuOpen(false)
                          setInviteOpen(true)
                        }}
                        className="w-full px-3 py-1.5 text-left text-sm text-slate-700 hover:bg-slate-50"
                      >
                        친구 초대
                      </button>
                    )}
                    {isOwner && !isDirect && (
                      <>
                        <button
                          onClick={() => {
                            setMenuOpen(false)
                            setRenameValue(room?.name ?? '')
                            setRenameOpen(true)
                          }}
                          className="w-full px-3 py-1.5 text-left text-sm text-slate-700 hover:bg-slate-50"
                        >
                          이름 변경
                        </button>
                        <button
                          onClick={() => {
                            setMenuOpen(false)
                            setConfirmDeleteOpen(true)
                          }}
                          className="w-full px-3 py-1.5 text-left text-sm text-red-600 hover:bg-red-50"
                        >
                          채팅방 삭제
                        </button>
                      </>
                    )}
                  </div>
                </>
              )}
            </>
          )}
        </div>
      </div>

      <div ref={scrollRef} className="flex-1 overflow-y-auto bg-slate-50/70 px-6 py-5">
        {loading ? (
          <Spinner />
        ) : (
          <div className="flex flex-col gap-3">
            {hasOlder && (
              <div className="flex justify-center">
                <Button variant="ghost" size="sm" loading={loadingOlder} onClick={handleLoadOlder}>
                  이전 메시지 더보기
                </Button>
              </div>
            )}
            {messages.map((m) => {
              // 이름은 동명이인이 있을 수 있으므로 userNo로 비교 (구버전 저장 프로필에 userNo가 없으면 이름으로 대체)
              const mine =
                currentUser?.userNo != null ? m.userNo === currentUser.userNo : m.userName === currentUser?.name
              return (
                <div key={m.messageNo} className={`flex gap-2.5 ${mine ? 'flex-row-reverse' : 'flex-row'}`}>
                  {!mine && (
                    <span className="mt-5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-slate-200 to-slate-300 text-xs font-semibold text-slate-600">
                      {m.userName?.slice(0, 1)}
                    </span>
                  )}
                  <div className={`flex max-w-[70%] flex-col ${mine ? 'items-end' : 'items-start'}`}>
                    {!mine && <span className="mb-1 text-xs font-medium text-slate-500">{m.userName}</span>}
                    <div className={`flex items-end gap-1.5 ${mine ? 'flex-row-reverse' : 'flex-row'}`}>
                      <div
                        className={`whitespace-pre-wrap break-words px-3.5 py-2 text-sm leading-relaxed ${
                          mine
                            ? 'rounded-2xl rounded-br-md bg-gradient-to-b from-brand-500 to-brand-600 text-white shadow-brand'
                            : 'rounded-2xl rounded-bl-md bg-white text-slate-800 shadow-xs ring-1 ring-slate-200/80'
                        }`}
                      >
                        {m.content}
                      </div>
                      <span className="shrink-0 pb-0.5 text-[10.5px] text-slate-400">
                        {formatDateTime(m.createdAt)}
                      </span>
                    </div>
                  </div>
                </div>
              )
            })}
            <div ref={bottomRef} />
          </div>
        )}
      </div>

      <form onSubmit={handleSend} className="border-t border-slate-200/80 bg-white p-3.5">
        <div className="flex items-center gap-2 rounded-2xl border border-slate-200 bg-slate-50/70 p-1.5 pl-4 transition-shadow focus-within:border-brand-400 focus-within:bg-white focus-within:ring-4 focus-within:ring-brand-500/10">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="메시지를 입력하세요"
            className="flex-1 bg-transparent py-1.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none"
          />
          <Button type="submit" size="sm" disabled={!connected} className="rounded-xl px-4">
            <Send className="h-3.5 w-3.5" />
            전송
          </Button>
        </div>
      </form>

      {chatroomNo && (
        <InviteModal
          open={inviteOpen}
          chatroomNo={Number(chatroomNo)}
          friends={friends}
          memberUserNos={members.map((m) => m.userNo)}
          onClose={() => setInviteOpen(false)}
          onInvited={() => {
            setInviteOpen(false)
            reloadRooms()
          }}
        />
      )}

      <Modal
        open={renameOpen}
        title="채팅방 이름 변경"
        onClose={() => setRenameOpen(false)}
        footer={
          <>
            <Button variant="secondary" size="sm" onClick={() => setRenameOpen(false)}>
              취소
            </Button>
            <Button size="sm" type="submit" form="rename-room-form" loading={roomBusy}>
              변경
            </Button>
          </>
        }
      >
        <form id="rename-room-form" onSubmit={handleRename}>
          <Input
            label="채팅방 이름"
            value={renameValue}
            onChange={(e) => setRenameValue(e.target.value)}
            maxLength={255}
            required
          />
        </form>
      </Modal>

      <ConfirmDialog
        open={confirmDeleteOpen}
        title="채팅방을 삭제하시겠습니까?"
        description="모든 참여자의 목록에서 사라지고 더 이상 메시지를 보낼 수 없습니다."
        confirmLabel="삭제"
        danger
        loading={roomBusy}
        onConfirm={handleDeleteRoom}
        onCancel={() => setConfirmDeleteOpen(false)}
      />
    </div>
  )
}
