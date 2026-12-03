import { useCallback, useEffect, useState } from 'react'
import { companyLabel } from '@/lib/company'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { MessageSquarePlus, Search, Users } from 'lucide-react'
import { friendApi } from '@/api/friendApi'
import { chatroomApi } from '@/api/chatroomApi'
import type { FriendListItem } from '@/types/friend'
import type { ChatroomListItem } from '@/types/chat'
import { Spinner } from '@/components/common/Spinner'
import { getErrorMessage } from '@/lib/errorMessage'
import clsx from 'clsx'
import { GroupChatModal } from './GroupChatModal'
import { useAuthStore } from '@/stores/useAuthStore'
import { getChatroomDisplayName, isDirectRoomWith } from './chatroomName'
import { CountBadge } from '@/components/common/CountBadge'
import { CHAT_CHANGED_EVENT } from '@/hooks/useRealtimeNotifications'
import { UserStatusBadge } from '@/components/common/UserStatusBadge'

// 상세 페이지(Outlet)와 채팅방 목록을 공유하기 위한 context
export interface ChatOutletContext {
  rooms: ChatroomListItem[]
  reloadRooms: () => void
  // 채팅방 초대 모달에서 사용
  friends: FriendListItem[]
}

// 방 목록은 실시간 신호(CHAT_CHANGED_EVENT)로 갱신하고, 폴링은 연결이 끊겼을 때의 안전망
const ROOM_REFRESH_INTERVAL_MS = 60_000

export function ChatLayout() {
  const navigate = useNavigate()
  const myUserNo = useAuthStore((s) => s.user?.userNo)
  const [friends, setFriends] = useState<FriendListItem[]>([])
  const [loadingFriends, setLoadingFriends] = useState(true)
  const [keyword, setKeyword] = useState('')

  const [rooms, setRooms] = useState<ChatroomListItem[]>([])
  const [loadingRooms, setLoadingRooms] = useState(true)

  const [menuForUserNo, setMenuForUserNo] = useState<number | null>(null)
  const [messagingUserNo, setMessagingUserNo] = useState<number | null>(null)
  const [groupModalOpen, setGroupModalOpen] = useState(false)

  function loadFriends() {
    setLoadingFriends(true)
    friendApi
      .list({ page: 0, size: 100 })
      .then(setFriends)
      .catch((error) => toast.error(getErrorMessage(error)))
      .finally(() => setLoadingFriends(false))
  }

  // silent: 주기적 갱신 시에는 스피너/에러 토스트를 띄우지 않음
  const loadRooms = useCallback((silent = false) => {
    if (!silent) setLoadingRooms(true)
    return chatroomApi
      .joined({ page: 0, size: 100 })
      .then(setRooms)
      .catch((error) => {
        if (!silent) toast.error(getErrorMessage(error))
      })
      .finally(() => {
        if (!silent) setLoadingRooms(false)
      })
  }, [])

  useEffect(loadFriends, [])
  useEffect(() => {
    loadRooms()
    const timer = window.setInterval(() => loadRooms(true), ROOM_REFRESH_INTERVAL_MS)
    // 새 메시지(다른 방)·초대·새 대화방 → 목록과 안 읽음 수 즉시 갱신
    const onChatChanged = () => loadRooms(true)
    window.addEventListener(CHAT_CHANGED_EVENT, onChatChanged)
    return () => {
      window.clearInterval(timer)
      window.removeEventListener(CHAT_CHANGED_EVENT, onChatChanged)
    }
  }, [loadRooms])

  const filteredFriends = friends.filter((f) => f.name.includes(keyword) || (f.companyName ?? '').includes(keyword))

  // 친구와의 1:1 대화방: 목록에 이미 있으면 바로 이동, 없으면 서버에서 찾거나 생성한다.
  // (기존에는 "방 이름 == 친구 이름"으로 찾았는데, 상대방 쪽에서는 방 이름이 자기 이름이라
  //  상대가 다시 메시지를 보내면 같은 상대와의 방이 중복 생성되는 문제가 있었음)
  async function handleMessageFriend(friend: FriendListItem) {
    setMenuForUserNo(null)
    setMessagingUserNo(friend.userNo)
    try {
      const existing = rooms.find((r) => isDirectRoomWith(r, friend.userNo))
      if (existing) {
        navigate(`/chat/${existing.chatroomNo}`)
        return
      }
      const res = await chatroomApi.openDirect(friend.userNo)
      await loadRooms(true)
      navigate(`/chat/${res.chatroomNo}`)
    } catch (error) {
      toast.error(getErrorMessage(error))
    } finally {
      setMessagingUserNo(null)
    }
  }

  return (
    <div className="flex h-[calc(100vh-8.75rem)] overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-card">
      <aside className="flex w-80 shrink-0 flex-col border-r border-slate-200/80 bg-white">
        <div className="border-b border-slate-100 p-4">
          <p className="mb-3 text-[17px] font-bold tracking-tight text-slate-900">메시지</p>
          <div className="relative">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              placeholder="친구 검색"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pl-8 pr-3 text-sm transition-shadow focus:border-brand-400 focus:bg-white focus:outline-none focus:ring-4 focus:ring-brand-500/10"
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto">
          <div className="px-3 pt-3">
            <p className="px-1 pb-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              친구 {friends.length > 0 && `· ${friends.length}`}
            </p>
            {loadingFriends ? (
              <Spinner label="" />
            ) : filteredFriends.length === 0 ? (
              <p className="px-1 py-3 text-xs text-slate-400">친구가 없습니다.</p>
            ) : (
              <ul className="flex flex-col">
                {filteredFriends.map((friend) => (
                  <li key={friend.userNo} className="relative">
                    <button
                      onClick={() => setMenuForUserNo(friend.userNo)}
                      className="flex w-full items-center gap-3 rounded-xl px-2 py-2 text-left transition-colors hover:bg-slate-50"
                    >
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full bg-gradient-to-br from-brand-400 to-brand-700 text-xs font-semibold text-white">
                        {friend.imageUrl ? (
                          <img src={friend.imageUrl} alt="" className="h-full w-full object-cover" />
                        ) : (
                          friend.name.slice(0, 1)
                        )}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="flex items-center gap-1.5 truncate text-sm font-medium text-slate-800">
                          {friend.name}
                          <UserStatusBadge status={friend.userStatus} compact />
                        </span>
                        <span className="block truncate text-xs text-slate-400">
                          {companyLabel(friend.companyName)}
                        </span>
                      </span>
                      {messagingUserNo === friend.userNo && (
                        <span className="h-3 w-3 shrink-0 animate-spin rounded-full border-2 border-slate-300 border-t-slate-600" />
                      )}
                    </button>

                    {menuForUserNo === friend.userNo && (
                      <>
                        <button
                          aria-label="닫기"
                          className="fixed inset-0 z-40 cursor-default"
                          onClick={() => setMenuForUserNo(null)}
                        />
                        <div className="absolute left-2 top-full z-50 mt-0.5 w-40 rounded-lg border border-slate-200 bg-white py-1 shadow-pop">
                          <button
                            onClick={() => handleMessageFriend(friend)}
                            className="w-full px-3 py-1.5 text-left text-sm text-slate-700 hover:bg-slate-50"
                          >
                            메시지 보내기
                          </button>
                        </div>
                      </>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="mt-2 px-3 pb-3 pt-2">
            <div className="mb-1.5 flex items-center justify-between px-1">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">채팅방</p>
              <button
                onClick={() => setGroupModalOpen(true)}
                aria-label="단체 채팅 만들기"
                className="rounded-lg p-1.5 text-brand-600 transition-colors hover:bg-brand-50"
              >
                <MessageSquarePlus className="h-4 w-4" strokeWidth={2} />
              </button>
            </div>
            {loadingRooms ? (
              <Spinner label="" />
            ) : rooms.length === 0 ? (
              <p className="px-1 py-3 text-xs text-slate-400">참여중인 채팅방이 없습니다.</p>
            ) : (
              <ul className="flex flex-col">
                {rooms.map((room) => (
                  <li key={room.chatroomNo}>
                    <NavLink
                      to={`/chat/${room.chatroomNo}`}
                      className={({ isActive }) =>
                        clsx(
                          'flex items-center gap-3 rounded-xl px-2 py-2 text-sm transition-colors',
                          isActive
                            ? 'bg-brand-50 text-brand-800 ring-1 ring-inset ring-brand-100'
                            : 'text-slate-700 hover:bg-slate-50',
                        )
                      }
                    >
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-b from-slate-100 to-slate-200 text-slate-500 ring-1 ring-inset ring-slate-200">
                        <Users className="h-4 w-4" strokeWidth={2} />
                      </span>
                      <span className="min-w-0 flex-1 truncate font-medium">
                        {getChatroomDisplayName(room, myUserNo)}
                      </span>
                      {/* 안 읽은 메시지 수 (최대 999+) */}
                      <CountBadge count={room.unreadCount} />
                    </NavLink>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </aside>

      <div className="min-w-0 flex-1">
        <Outlet context={{ rooms, reloadRooms: () => loadRooms(true), friends } satisfies ChatOutletContext} />
      </div>

      <GroupChatModal
        open={groupModalOpen}
        friends={friends}
        onClose={() => setGroupModalOpen(false)}
        onCreated={(chatroomNo) => {
          setGroupModalOpen(false)
          loadRooms()
          navigate(`/chat/${chatroomNo}`)
        }}
      />
    </div>
  )
}
