import { useEffect, useState } from 'react'
import { companyLabel } from '@/lib/company'
import { toast } from 'sonner'
import { chatroomApi } from '@/api/chatroomApi'
import type { FriendListItem } from '@/types/friend'
import { Modal } from '@/components/common/Modal'
import { Button } from '@/components/common/Button'
import { EmptyState } from '@/components/common/EmptyState'
import { getErrorMessage } from '@/lib/errorMessage'

interface InviteModalProps {
  open: boolean
  chatroomNo: number
  friends: FriendListItem[]
  memberUserNos: number[]
  onClose: () => void
  onInvited: () => void
}

/** 기존 채팅방에 친구 초대 (이미 참여 중인 친구는 제외) */
export function InviteModal({ open, chatroomNo, friends, memberUserNos, onClose, onInvited }: InviteModalProps) {
  const [selected, setSelected] = useState<Set<number>>(new Set())
  const [inviting, setInviting] = useState(false)

  useEffect(() => {
    if (open) setSelected(new Set())
  }, [open])

  const candidates = friends.filter((f) => !memberUserNos.includes(f.userNo))

  function toggle(userNo: number) {
    setSelected((prev) => {
      const next = new Set(prev)
      if (next.has(userNo)) next.delete(userNo)
      else next.add(userNo)
      return next
    })
  }

  async function handleInvite() {
    if (selected.size === 0) return
    setInviting(true)
    try {
      const res = await chatroomApi.invite(chatroomNo, Array.from(selected))
      toast.success(res.message)
      onInvited()
    } catch (error) {
      toast.error(getErrorMessage(error))
    } finally {
      setInviting(false)
    }
  }

  return (
    <Modal
      open={open}
      title="채팅방에 초대"
      onClose={onClose}
      footer={
        <>
          <Button variant="secondary" size="sm" onClick={onClose}>
            취소
          </Button>
          <Button size="sm" loading={inviting} disabled={selected.size === 0} onClick={handleInvite}>
            {selected.size > 0 ? `${selected.size}명 초대` : '초대'}
          </Button>
        </>
      }
    >
      {candidates.length === 0 ? (
        <EmptyState title="초대할 수 있는 친구가 없습니다." description="친구가 모두 이미 참여 중입니다." />
      ) : (
        <ul className="flex max-h-64 flex-col gap-1 overflow-y-auto">
          {candidates.map((friend) => (
            <li key={friend.userNo}>
              <label className="flex items-center gap-3 rounded-lg px-2 py-1.5 hover:bg-slate-50">
                <input
                  type="checkbox"
                  checked={selected.has(friend.userNo)}
                  onChange={() => toggle(friend.userNo)}
                  className="h-4 w-4 rounded border-slate-300"
                />
                <span className="text-sm text-slate-800">{friend.name}</span>
                <span className="text-xs text-slate-400">{companyLabel(friend.companyName)}</span>
              </label>
            </li>
          ))}
        </ul>
      )}
    </Modal>
  )
}
