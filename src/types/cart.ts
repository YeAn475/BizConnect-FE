export interface SupplierListItem {
  supplierCompanyNo: number
  supplierCompanyName: string
}

export interface BuyerCompanyListItem {
  buyerCompanyNo: number
  buyerCompanyName: string
}

export interface CompanyProductListItem {
  productNo: number
  name: string
  imageUrl: string | null
  // 백엔드 필드는 `boolean isUsed`지만 Lombok getter가 isUsed()라서 Jackson이 "used"로 직렬화함
  used: boolean
}

export interface AssignProductResponse {
  productName: string[]
}
