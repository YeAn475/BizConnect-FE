export interface ProductListItem {
  productNo: number
  name: string
  imageUrl: string | null
}

export interface ProductDetail {
  productNo: number
  unitName: string
  categoryName: string
  manufacturerName: string
  productStatusName: string
  name: string
  content: string
  price: number
  imageUrl: string | null
  createdAt: string
  updatedAt: string
}

export interface ProductCreateInput {
  name: string
  unit: string
  category: string
  manufacturer: string
  productStatus: string
  content: string
  price: number
  imageUrl?: string
}

// 상품 수정 (회사는 바꿀 수 없음)
export type ProductUpdateInput = Omit<ProductCreateInput, 'imageUrl'>
