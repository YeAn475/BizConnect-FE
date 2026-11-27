import { type FormEvent, useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { toast } from 'sonner'
import { noticeApi } from '@/api/noticeApi'
import { getErrorMessage } from '@/lib/errorMessage'
import { PageHeader } from '@/components/common/PageHeader'
import { Card } from '@/components/common/Card'
import { Input, Textarea } from '@/components/common/Input'
import { Button } from '@/components/common/Button'
import { Spinner } from '@/components/common/Spinner'

export function NoticeFormPage() {
  const { noticeNo } = useParams<{ noticeNo: string }>()
  const isEdit = Boolean(noticeNo)
  const navigate = useNavigate()

  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const [loading, setLoading] = useState(isEdit)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (!noticeNo) return
    noticeApi
      .get(Number(noticeNo))
      .then((n) => {
        setTitle(n.title)
        setContent(n.content)
      })
      .catch((error) => toast.error(getErrorMessage(error)))
      .finally(() => setLoading(false))
  }, [noticeNo])

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setSaving(true)
    try {
      if (isEdit) {
        await noticeApi.update(Number(noticeNo), { title, content })
        toast.success('공지사항이 수정되었습니다.')
        navigate(`/notices/${noticeNo}`)
      } else {
        const notice = await noticeApi.create({ title, content })
        toast.success('공지사항이 등록되었습니다.')
        navigate(`/notices/${notice.noticeNo}`)
      }
    } catch (error) {
      toast.error(getErrorMessage(error))
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <Spinner />

  return (
    <div className="mx-auto max-w-xl">
      <PageHeader title={isEdit ? '공지사항 수정' : '공지사항 작성'} />
      <Card>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <Input label="제목" value={title} onChange={(e) => setTitle(e.target.value)} maxLength={255} required />
          <Textarea label="내용" value={content} onChange={(e) => setContent(e.target.value)} rows={8} required />
          <Button type="submit" loading={saving} className="self-start">
            {isEdit ? '수정 완료' : '등록'}
          </Button>
        </form>
      </Card>
    </div>
  )
}
