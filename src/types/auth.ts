export interface LoginRequest {
  email: string
  password: string
}

export interface LoginResponse {
  accessToken: string
  refreshToken: string
}

export interface EmailVerificationResponse {
  message: string
  // 인증코드 유효 시간(초) / 인증 완료 후에는 가입을 마쳐야 하는 남은 시간(초)
  expiresInSeconds: number
  // 다시 요청할 수 있을 때까지 남은 시간(초)
  resendAfterSeconds: number
}
