import { client } from './client'
import type { MessageResponse, PageParams } from '@/types/common'
import type { ProductCreateInput, ProductDetail, ProductListItem, ProductUpdateInput } from '@/types/product'

export const productApi = {
  // 우리 회사 상품 (삭제된 상품 제외, 최신순)
  list: (params: PageParams) => client.get<ProductListItem[]>('/product/list', { params }).then((r) => r.data),
  get: (productNo: number) =>
    client.get<ProductDetail>(`/product/${productNo}`, { params: { productNo } }).then((r) => r.data),
  // 운영·개발관리자 + 우리 회사 상품만
  update: (productNo: number, input: ProductUpdateInput) =>
    client.put<ProductDetail>(`/product/${productNo}`, input).then((r) => r.data),
  // soft delete (과거 주문 이력은 유지)
  remove: (productNo: number) => client.delete<MessageResponse>(`/product/${productNo}`).then((r) => r.data),
  create: (payload: ProductCreateInput, image?: File) => {
    const form = new FormData()
    if (image) form.append('image', image)
    return client
      .post<{ message: string; productNo: number; imageUrl: string | null }>('/product/', form, { params: payload })
      .then((r) => r.data)
  },
  uploadImage: (productNo: number, file: File) => {
    const form = new FormData()
    form.append('image', file)
    return client
      .post<{ message: string; url: string }>(`/product/${productNo}/image`, form)
      .then((r) => r.data)
  },
}
