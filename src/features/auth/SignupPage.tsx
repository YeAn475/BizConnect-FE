import { type FormEvent, useEffect, useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import clsx from 'clsx'
import { CheckCircle2 } from 'lucide-react'
import { userApi } from '@/api/userApi'
import { authApi } from '@/api/authApi'
import { Button } from '@/components/common/Button'
import { Input } from '@/components/common/Input'
import { PasswordStrengthMeter } from '@/components/common/PasswordStrengthMeter'
import { getErrorMessage } from '@/lib/errorMessage'
import { checkPassword, isEmail } from '@/lib/passwordPolicy'

const initialForm = { name: '', email: '', password: '', passwordConfirm: '', phoneNumber: '', address: '' }

type EmailStage = 'idle' | 'sent' | 'verified'

function formatSeconds(total: number) {
  const s = Math.max(0, Math.ceil(total))
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`
}

export function SignupPage() {
  const [form, setForm] = useState(initialForm)
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  // 이메일 인증 상태
  const [stage, setStage] = useState<EmailStage>('idle')
  const [code, setCode] = useState('')
  const [sending, setSending] = useState(false)
  const [verifying, setVerifying] = useState(false)
  const [codeExpiresAt, setCodeExpiresAt] = useState(0)
  const [resendAt, setResendAt] = useState(0)
  const [now, setNow] = useState(() => Date.now())

  // 남은 시간 표시용 1초 타이머 (인증코드를 보낸 뒤에만)
  useEffect(() => {
    if (stage !== 'sent') return
    const timer = window.setInterval(() => setNow(Date.now()), 1000)
    return () => window.clearInterval(timer)
  }, [stage])

  const passwordCheck = useMemo(() => checkPassword(form.password, form.email), [form.password, form.email])
  const passwordMismatch = form.passwordConfirm.length > 0 && form.password !== form.passwordConfirm
  const emailValid = isEmail(form.email)
  const codeLeft = (codeExpiresAt - now) / 1000
  const resendLeft = (resendAt - now) / 1000

  function update<K extends keyof typeof initialForm>(key: K, value: string) {
    setForm((f) => ({ ...f, [key]: value }))
    // 인증한 뒤 이메일을 바꾸면 다시 인증해야 함
    if (key === 'email' && stage !== 'idle') {
      setStage('idle')
      setCode('')
    }
  }

  async function handleSendCode() {
    if (!emailValid) {
      toast.error('이메일 형식이 올바르지 않습니다.')
      return
    }
    setSending(true)
    try {
      const res = await authApi.sendEmailCode(form.email.trim())
      const t = Date.now()
      setNow(t)
      setCodeExpiresAt(t + res.expiresInSeconds * 1000)
      setResendAt(t + res.resendAfterSeconds * 1000)
      setStage('sent')
      setCode('')
      toast.success(res.message)
    } catch (error) {
      toast.error(getErrorMessage(error, '인증코드를 보내지 못했습니다.'))
    } finally {
      setSending(false)
    }
  }

  async function handleVerify() {
    if (!/^\d{6}$/.test(code)) {
      toast.error('인증코드 6자리를 입력해주세요.')
      return
    }
    setVerifying(true)
    try {
      const res = await authApi.verifyEmailCode(form.email.trim(), code)
      setStage('verified')
      toast.success(res.message)
    } catch (error) {
      toast.error(getErrorMessage(error, '인증에 실패했습니다.'))
    } finally {
      setVerifying(false)
    }
  }

  const canSubmit = stage === 'verified' && passwordCheck.acceptable && !passwordMismatch && form.passwordConfirm !== ''

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (stage !== 'verified') {
      toast.error('이메일 인증을 먼저 완료해주세요.')
      return
    }
    if (!passwordCheck.acceptable) {
      toast.error(passwordCheck.problems[0] ?? "비밀번호가 너무 쉽습니다. '중간' 이상으로 만들어주세요.")
      return
    }
    if (form.password !== form.passwordConfirm) {
      toast.error('비밀번호가 일치하지 않습니다.')
      return
    }
    setLoading(true)
    try {
      await userApi.signup({ ...form, email: form.email.trim(), name: form.name.trim() })
      toast.success('회원가입이 완료되었습니다. 로그인해주세요.')
      navigate('/login', { replace: true })
    } catch (error) {
      toast.error(getErrorMessage(error, '회원가입에 실패했습니다.'))
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <div className="mb-1">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">회원가입</h1>
        <p className="mt-1.5 text-sm text-slate-500">이메일 인증 후 몇 가지 정보만 입력하면 시작할 수 있어요.</p>
      </div>
      <Input id="name" label="이름" value={form.name} onChange={(e) => update('name', e.target.value)} required />

      {/* 1) 이메일 + 인증코드 */}
      <div className="flex flex-col gap-2">
        <div className="flex items-end gap-2">
          <div className="flex-1">
            <Input
              id="email"
              type="email"
              label="이메일 (아이디)"
              value={form.email}
              onChange={(e) => update('email', e.target.value)}
              placeholder="name@company.com"
              required
              autoComplete="email"
              readOnly={stage === 'verified'}
              error={form.email && !emailValid ? '이메일 형식으로 입력해주세요.' : undefined}
            />
          </div>
          {stage !== 'verified' && (
            <Button
              type="button"
              variant="secondary"
              loading={sending}
              disabled={!emailValid || (stage === 'sent' && resendLeft > 0)}
              onClick={handleSendCode}
              className={clsx(form.email && !emailValid && 'mb-5')}
            >
              {stage === 'sent' ? (resendLeft > 0 ? `재전송 ${Math.ceil(resendLeft)}초` : '재전송') : '인증코드 받기'}
            </Button>
          )}
        </div>
        {stage === 'sent' && (
          <div className="flex items-end gap-2">
            <div className="flex-1">
              <Input
                id="code"
                label="인증코드"
                inputMode="numeric"
                maxLength={6}
                value={code}
                onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))}
                placeholder="메일로 받은 6자리"
                autoComplete="one-time-code"
                hint={
                  codeLeft > 0 ? `남은 시간 ${formatSeconds(codeLeft)}` : '인증코드가 만료되었습니다. 재전송해주세요.'
                }
              />
            </div>
            <Button
              type="button"
              loading={verifying}
              disabled={code.length !== 6 || codeLeft <= 0}
              onClick={handleVerify}
              className="mb-5"
            >
              확인
            </Button>
          </div>
        )}
        {stage === 'verified' && (
          <p className="flex items-center gap-1.5 text-xs font-medium text-emerald-600">
            <CheckCircle2 className="h-4 w-4" />
            이메일 인증 완료 (30분 안에 가입을 마쳐주세요)
          </p>
        )}
      </div>

      {/* 2) 비밀번호 (중간 이상만 가능) */}
      <Input
        id="password"
        type="password"
        label="비밀번호"
        value={form.password}
        onChange={(e) => update('password', e.target.value)}
        required
        autoComplete="new-password"
      />
      <PasswordStrengthMeter check={passwordCheck} />
      <Input
        id="passwordConfirm"
        type="password"
        label="비밀번호 확인"
        value={form.passwordConfirm}
        onChange={(e) => update('passwordConfirm', e.target.value)}
        required
        autoComplete="new-password"
        error={passwordMismatch ? '비밀번호가 일치하지 않습니다.' : undefined}
      />
      <Input
        id="phoneNumber"
        label="전화번호"
        value={form.phoneNumber}
        onChange={(e) => update('phoneNumber', e.target.value)}
        placeholder="010-0000-0000"
        required
      />
      <Input
        id="address"
        label="주소"
        value={form.address}
        onChange={(e) => update('address', e.target.value)}
        required
      />
      <Button type="submit" loading={loading} disabled={!canSubmit} className="mt-2 w-full">
        가입하기
      </Button>
      {stage !== 'verified' && (
        <p className="-mt-2 text-center text-xs text-slate-400">이메일 인증을 마치면 가입할 수 있어요.</p>
      )}
      <p className="text-center text-sm text-slate-500">
        이미 계정이 있으신가요?{' '}
        <Link to="/login" className="font-medium text-slate-900 hover:underline">
          로그인
        </Link>
      </p>
    </form>
  )
}
