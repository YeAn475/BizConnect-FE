export interface SignupRequest {
  name: string
  email: string
  password: string
  passwordConfirm: string
  phoneNumber: string
  address: string
}

export interface UserProfile {
  userNo: number
  name: string
  roleNo: number
  roleName: string
  // 회사 소속이 없으면 null
  companyNo: number | null
  companyName: string | null
  positionName: string
  // 근무 상태 (1 근무중, 2 퇴근, 3 휴가, 4 병가, 5 퇴사)
  userStatusNo: number
  userStatus: string
  email: string
  phoneNumber: string
  address: string
  imageUrl: string | null
  createdAt: string
  updatedAt: string
  isOpened: boolean
}

export interface ProfileUpdateRequest {
  phoneNumber: string
  address: string
}

export interface PasswordUpdateRequest {
  password: string
  newPassword: string
  confirmPassword: string
}

export interface UserStatusOption {
  userStatusNo: number
  name: string
}
