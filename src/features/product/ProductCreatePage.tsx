import { type FormEvent, useRef, useState } from 'react'
import { ImagePlaceholder } from '@/components/common/ImagePlaceholder'
import { useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { productApi } from '@/api/productApi'
import { PageHeader } from '@/components/common/PageHeader'
import { Card } from '@/components/common/Card'
import { Input, Textarea } from '@/components/common/Input'
import { Button } from '@/components/common/Button'
import { getErrorMessage } from '@/lib/errorMessage'

export function ProductCreatePage() {
  const navigate = useNavigate()
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [form, setForm] = useState({
    name: '',
    unit: '',
    category: '',
    manufacturer: '',
    productStatus: '판매중',
    content: '',
    price: '',
  })
  const [imageFile, setImageFile] = useState<File | null>(null)
  const [imagePreview, setImagePreview] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  function update<K extends keyof typeof form>(key: K, value: string) {
    setForm((f) => ({ ...f, [key]: value }))
  }

  function handleImageSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    setImageFile(file)
    setImagePreview(URL.createObjectURL(file))
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setLoading(true)
    try {
      const res = await productApi.create({ ...form, price: Number(form.price) }, imageFile ?? undefined)
      toast.success(res.message || '상품이 등록되었습니다.')
      navigate(`/supplier/products/${res.productNo}`)
    } catch (error) {
      toast.error(getErrorMessage(error))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="mx-auto max-w-xl">
      <PageHeader title="상품 등록" />
      <Card>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div>
            <p className="mb-1 text-sm font-medium text-slate-700">상품 이미지</p>
            <div className="mb-2 flex h-40 items-center justify-center overflow-hidden rounded-lg bg-slate-100">
              {imagePreview ? (
                <img src={imagePreview} alt="" className="h-full w-full object-cover" />
              ) : (
                <ImagePlaceholder />
              )}
            </div>
            <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={handleImageSelect} />
            <Button type="button" variant="secondary" size="sm" onClick={() => fileInputRef.current?.click()}>
              {imageFile ? '이미지 변경' : '이미지 선택'}
            </Button>
          </div>

          <Input label="상품명" value={form.name} onChange={(e) => update('name', e.target.value)} required />
          <Input
            label="단위"
            value={form.unit}
            onChange={(e) => update('unit', e.target.value)}
            placeholder="EA, BOX 등"
            required
          />
          <Input label="카테고리" value={form.category} onChange={(e) => update('category', e.target.value)} required />
          <Input
            label="제조사"
            value={form.manufacturer}
            onChange={(e) => update('manufacturer', e.target.value)}
            required
          />
          <Input
            label="상품 상태"
            value={form.productStatus}
            onChange={(e) => update('productStatus', e.target.value)}
            required
          />
          <Input
            type="number"
            label="가격"
            value={form.price}
            onChange={(e) => update('price', e.target.value)}
            min={0}
            required
          />
          <Textarea
            label="상품 설명"
            value={form.content}
            onChange={(e) => update('content', e.target.value)}
            required
          />
          <Button type="submit" loading={loading} className="self-start">
            등록
          </Button>
        </form>
      </Card>
    </div>
  )
}
