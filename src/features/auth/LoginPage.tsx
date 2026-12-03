import { type FormEvent, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { authApi } from '@/api/authApi'
import { userApi } from '@/api/userApi'
import { useAuthStore } from '@/stores/useAuthStore'
import { Button } from '@/components/common/Button'
import { Input } from '@/components/common/Input'
import { getErrorMessage } from '@/lib/errorMessage'
import { resetStatusPrompt } from '@/lib/statusPrompt'
import { isEmail } from '@/lib/passwordPolicy'

export function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()
  const setTokens = useAuthStore((s) => s.setTokens)
  const setUser = useAuthStore((s) => s.setUser)

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    // 일반 사용자는 이메일, 관리자는 관리자 아이디(예: admin)로 로그인 — '@'가 있으면 이메일 형식 검사
    if (email.includes('@') && !isEmail(email)) {
      toast.error('이메일 형식이 올바르지 않습니다.')
      return
    }
    setLoading(true)
    try {
      const tokens = await authApi.login({ email: email.trim(), password })
      setTokens(tokens)
      const profile = await userApi.getProfile()
      setUser(profile)
      // 로그인할 때마다 근무 상태(출근)를 다시 물어봄
      resetStatusPrompt()
      navigate('/', { replace: true })
    } catch (error) {
      toast.error(getErrorMessage(error, '로그인에 실패했습니다.'))
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <div className="mb-1">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">로그인</h1>
        <p className="mt-1.5 text-sm text-slate-500">다시 오신 것을 환영합니다. 계정 정보를 입력하세요.</p>
      </div>
      <Input
        id="email"
        type="text"
        inputMode="email"
        label="이메일"
        placeholder="name@company.com"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        required
        autoComplete="username"
      />
      <Input
        id="password"
        type="password"
        label="비밀번호"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        required
        autoComplete="current-password"
      />
      <Button type="submit" loading={loading} className="mt-2 w-full">
        로그인
      </Button>
      <p className="text-center text-sm text-slate-500">
        계정이 없으신가요?{' '}
        <Link to="/signup" className="font-medium text-slate-900 hover:underline">
          회원가입
        </Link>
      </p>
      <p className="text-center text-xs text-slate-400">
        비밀번호를 잊으셨나요? 소속 회사의 회사관리자에게 비밀번호 초기화를 요청하세요.
      </p>
    </form>
  )
}
