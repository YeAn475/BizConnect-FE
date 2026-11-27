import { type FormEvent, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { inquiryApi } from '@/api/inquiryApi'
import type { InquiryCategory } from '@/types/inquiry'
import { getErrorMessage } from '@/lib/errorMessage'
import { PageHeader } from '@/components/common/PageHeader'
import { Card } from '@/components/common/Card'
import { Input, Select, Textarea } from '@/components/common/Input'
import { Button } from '@/components/common/Button'
import { Spinner } from '@/components/common/Spinner'

export function InquiryFormPage() {
  const navigate = useNavigate()
  const [categories, setCategories] = useState<InquiryCategory[]>([])
  const [categoryNo, setCategoryNo] = useState<number | null>(null)
  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    inquiryApi
      .categories()
      .then((list) => {
        setCategories(list)
        setCategoryNo(list[0]?.categoryNo ?? null)
      })
      .catch((error) => toast.error(getErrorMessage(error)))
      .finally(() => setLoading(false))
  }, [])

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (categoryNo == null) {
      toast.error('문의 유형을 선택해주세요.')
      return
    }
    setSaving(true)
    try {
      const inquiry = await inquiryApi.create({ categoryNo, title, content })
      toast.success('문의가 등록되었습니다. 답변이 등록되면 알림으로 알려드립니다.')
      navigate(`/inquiries/${inquiry.inquiryNo}`)
    } catch (error) {
      toast.error(getErrorMessage(error))
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <Spinner />

  return (
    <div className="mx-auto max-w-xl">
      <PageHeader title="문의하기" description="플랫폼 운영팀에 문의합니다." />
      <Card>
        {categories.length === 0 ? (
          <p className="text-sm text-slate-500">문의 유형이 등록되어 있지 않습니다. 관리자에게 문의해주세요.</p>
        ) : (
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <Select
              label="분류"
              value={String(categoryNo ?? '')}
              onChange={(e) => setCategoryNo(Number(e.target.value))}
              options={categories.map((c) => ({ value: String(c.categoryNo), label: c.name }))}
            />
            <Input label="제목" value={title} onChange={(e) => setTitle(e.target.value)} maxLength={255} required />
            <Textarea label="내용" value={content} onChange={(e) => setContent(e.target.value)} rows={8} required />
            <Button type="submit" loading={saving} className="self-start">
              제출
            </Button>
          </form>
        )}
      </Card>
    </div>
  )
}
