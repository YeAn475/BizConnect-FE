import { client } from './client'
import type { EmailVerificationResponse, LoginRequest, LoginResponse } from '@/types/auth'

export const authApi = {
  login: (payload: LoginRequest) => client.post<LoginResponse>('/auth/login', payload).then((r) => r.data),
  logout: () => client.post<string>('/auth/logout').then((r) => r.data),
  // 회원가입 이메일 인증
  sendEmailCode: (email: string) =>
    client.post<EmailVerificationResponse>('/auth/email/send', { email }).then((r) => r.data),
  verifyEmailCode: (email: string, code: string) =>
    client.post<EmailVerificationResponse>('/auth/email/verify', { email, code }).then((r) => r.data),
}
