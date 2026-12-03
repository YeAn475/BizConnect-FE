import { type FormEvent, useEffect, useRef, useState } from 'react'
import { ImagePlaceholder } from '@/components/common/ImagePlaceholder'
import { useNavigate, useParams } from 'react-router-dom'
import { toast } from 'sonner'
import { productApi } from '@/api/productApi'
import type { ProductDetail, ProductUpdateInput } from '@/types/product'
import { usePermission } from '@/lib/permissions'
import { Input, Textarea } from '@/components/common/Input'
import { ConfirmDialog } from '@/components/common/ConfirmDialog'
import { PageHeader } from '@/components/common/PageHeader'
import { Card } from '@/components/common/Card'
import { Button } from '@/components/common/Button'
import { Spinner } from '@/components/common/Spinner'
import { formatDateTime } from '@/lib/date'
import { getErrorMessage } from '@/lib/errorMessage'

export function ProductDetailPage() {
  const { productNo } = useParams<{ productNo: string }>()
  const navigate = useNavigate()
  // 수정·삭제·이미지 변경: 운영·개발관리자 (+ 우리 회사 상품은 서버에서 확인)
  const canEdit = usePermission('editProduct')
  const [product, setProduct] = useState<ProductDetail | null>(null)
  const [editForm, setEditForm] = useState<Record<keyof ProductUpdateInput, string> | null>(null)
  const [saving, setSaving] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [loading, setLoading] = useState(true)
  const [uploading, setUploading] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  function load() {
    if (!productNo) return
    setLoading(true)
    productApi
      .get(Number(productNo))
      .then(setProduct)
      .catch((error) => toast.error(getErrorMessage(error)))
      .finally(() => setLoading(false))
  }

  useEffect(load, [productNo])

  async function handleImageSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file || !productNo) return
    setUploading(true)
    try {
      await productApi.uploadImage(Number(productNo), file)
      toast.success('이미지가 업로드되었습니다.')
      load()
    } catch (error) {
      toast.error(getErrorMessage(error))
    } finally {
      setUploading(false)
      e.target.value = ''
    }
  }

  function startEdit() {
    if (!product) return
    setEditForm({
      name: product.name,
      unit: product.unitName,
      category: product.categoryName,
      manufacturer: product.manufacturerName,
      productStatus: product.productStatusName,
      content: product.content ?? '',
      price: String(product.price),
    })
  }

  function updateField(key: keyof ProductUpdateInput, value: string) {
    setEditForm((f) => (f ? { ...f, [key]: value } : f))
  }

  async function handleSave(e: FormEvent) {
    e.preventDefault()
    if (!editForm || !product) return
    setSaving(true)
    try {
      const updated = await productApi.update(product.productNo, { ...editForm, price: Number(editForm.price) })
      setProduct(updated)
      setEditForm(null)
      toast.success('상품 정보가 수정되었습니다.')
    } catch (error) {
      toast.error(getErrorMessage(error))
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete() {
    if (!product) return
    setDeleting(true)
    try {
      await productApi.remove(product.productNo)
      toast.success('상품이 삭제되었습니다. 기존 주문 이력은 그대로 유지됩니다.')
      navigate('/supplier/products', { replace: true })
    } catch (error) {
      toast.error(getErrorMessage(error))
    } finally {
      setDeleting(false)
    }
  }

  if (loading) return <Spinner />
  if (!product) return null

  return (
    <div className="mx-auto max-w-2xl">
      <PageHeader
        title={product.name}
        action={
          canEdit &&
          !editForm && (
            <div className="flex gap-2">
              <Button variant="secondary" size="sm" onClick={startEdit}>
                수정
              </Button>
              <Button variant="danger" size="sm" onClick={() => setConfirmDelete(true)}>
                삭제
              </Button>
            </div>
          )
        }
      />
      <Card>
        <div className="mb-4 flex h-56 items-center justify-center overflow-hidden rounded-lg bg-slate-100">
          {product.imageUrl ? (
            <img src={product.imageUrl} alt={product.name} className="h-full w-full object-cover" />
          ) : (
            <ImagePlaceholder />
          )}
        </div>
        {canEdit && (
          <div className="mb-4">
            <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={handleImageSelect} />
            <Button variant="secondary" size="sm" loading={uploading} onClick={() => fileInputRef.current?.click()}>
              이미지 업로드
            </Button>
          </div>
        )}
        {editForm ? (
          <form onSubmit={handleSave} className="flex flex-col gap-4">
            <Input
              label="상품명"
              value={editForm.name}
              onChange={(e) => updateField('name', e.target.value)}
              maxLength={50}
              required
            />
            <div className="grid grid-cols-2 gap-4">
              <Input
                label="단위"
                value={editForm.unit}
                onChange={(e) => updateField('unit', e.target.value)}
                required
              />
              <Input
                label="카테고리"
                value={editForm.category}
                onChange={(e) => updateField('category', e.target.value)}
                required
              />
              <Input
                label="제조사"
                value={editForm.manufacturer}
                onChange={(e) => updateField('manufacturer', e.target.value)}
                required
              />
              <Input
                label="상품 상태"
                value={editForm.productStatus}
                onChange={(e) => updateField('productStatus', e.target.value)}
                required
              />
            </div>
            <Input
              type="number"
              label="가격"
              min={0}
              value={editForm.price}
              onChange={(e) => updateField('price', e.target.value)}
              required
            />
            <Textarea label="설명" value={editForm.content} onChange={(e) => updateField('content', e.target.value)} />
            <div className="flex gap-2">
              <Button type="submit" size="sm" loading={saving}>
                저장
              </Button>
              <Button type="button" variant="ghost" size="sm" onClick={() => setEditForm(null)}>
                취소
              </Button>
            </div>
          </form>
        ) : (
          <>
            <dl className="grid grid-cols-2 gap-y-2 text-sm">
              <dt className="text-slate-400">가격</dt>
              <dd className="text-slate-800">{product.price.toLocaleString()}원</dd>
              <dt className="text-slate-400">단위</dt>
              <dd className="text-slate-800">{product.unitName}</dd>
              <dt className="text-slate-400">카테고리</dt>
              <dd className="text-slate-800">{product.categoryName}</dd>
              <dt className="text-slate-400">제조사</dt>
              <dd className="text-slate-800">{product.manufacturerName}</dd>
              <dt className="text-slate-400">상태</dt>
              <dd className="text-slate-800">{product.productStatusName}</dd>
              <dt className="text-slate-400">등록일</dt>
              <dd className="text-slate-800">{formatDateTime(product.createdAt)}</dd>
            </dl>
            <p className="mt-4 whitespace-pre-wrap text-sm text-slate-600">{product.content}</p>
          </>
        )}
      </Card>

      <ConfirmDialog
        open={confirmDelete}
        title="상품을 삭제하시겠습니까?"
        description="삭제한 상품은 상품 목록·거래처 카탈로그에서 사라지고 더 이상 주문할 수 없습니다. 기존 주문 이력은 유지됩니다."
        confirmLabel="삭제"
        danger
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setConfirmDelete(false)}
      />
    </div>
  )
}
