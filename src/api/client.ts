import axios, { AxiosError, type InternalAxiosRequestConfig } from 'axios'
import { useAuthStore } from '@/stores/useAuthStore'
import type { LoginResponse } from '@/types/auth'

// Injected by app/router.tsx after the router is created, to avoid a circular import
// between this module and the router (this module has no React/router dependency otherwise).
let navigateToLogin: (() => void) | null = null
export function setNavigateToLogin(fn: () => void) {
  navigateToLogin = fn
}

// Spring은 배열 쿼리를 `productNo=1&productNo=2` 형태로 받는다.
// axios 기본값(`productNo[]=1&productNo[]=2`)은 List<Long>에 바인딩되지 않으므로 indexes: null 로 지정.
export const client = axios.create({ baseURL: '/api', paramsSerializer: { indexes: null } })

// Separate instance with no interceptors, used only for the refresh call itself,
// so a failed refresh can't recursively trigger another refresh attempt.
const rawClient = axios.create({ baseURL: '/api' })

client.interceptors.request.use((config) => {
  const token = useAuthStore.getState().accessToken
  if (token) {
    config.headers.set('Authorization', `Bearer ${token}`)
  }
  return config
})

let refreshPromise: Promise<LoginResponse> | null = null

function isAuthEndpoint(config: InternalAxiosRequestConfig | undefined) {
  return Boolean(config?.url?.startsWith('/auth/'))
}

async function refreshTokens(): Promise<LoginResponse> {
  const refreshToken = useAuthStore.getState().refreshToken
  if (!refreshToken) throw new Error('No refresh token available')

  // Backend expects the refresh token as a raw JSON string body, not { refreshToken }.
  const { data } = await rawClient.post<LoginResponse>('/auth/refresh', JSON.stringify(refreshToken), {
    headers: { 'Content-Type': 'application/json' },
  })
  return data
}

/**
 * 여러 곳에서 동시에 호출돼도 refresh 요청은 한 번만 나가도록 공유한다.
 * (HTTP 401 인터셉터와 WebSocket 재연결에서 같이 사용)
 */
export async function refreshAccessToken(): Promise<LoginResponse> {
  refreshPromise ??= refreshTokens().finally(() => {
    refreshPromise = null
  })
  const tokens = await refreshPromise
  useAuthStore.getState().setTokens(tokens)
  return tokens
}

client.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalConfig = error.config as (InternalAxiosRequestConfig & { _retried?: boolean }) | undefined

    if (error.response?.status !== 401 || !originalConfig || originalConfig._retried || isAuthEndpoint(originalConfig)) {
      throw error
    }

    originalConfig._retried = true

    try {
      const tokens = await refreshAccessToken()
      originalConfig.headers.set('Authorization', `Bearer ${tokens.accessToken}`)
      return client(originalConfig)
    } catch (refreshError) {
      useAuthStore.getState().logout()
      navigateToLogin?.()
      throw refreshError
    }
  },
)
