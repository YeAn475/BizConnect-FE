import clsx from 'clsx'
import { PASSWORD_RULES, STRENGTH_LABEL, type PasswordCheck } from '@/lib/passwordPolicy'

const LEVEL = { empty: 0, invalid: 0, weak: 1, medium: 2, strong: 3 } as const
const BAR_COLOR = {
  empty: '',
  invalid: 'bg-red-500',
  weak: 'bg-red-500',
  medium: 'bg-amber-500',
  strong: 'bg-emerald-500',
}
const TEXT_COLOR = {
  empty: '',
  invalid: 'text-red-600',
  weak: 'text-red-600',
  medium: 'text-amber-600',
  strong: 'text-emerald-600',
}

/** 비밀번호 강도 표시: 쉬움 / 중간 / 어려움 ('중간' 이상만 사용 가능) */
export function PasswordStrengthMeter({ check }: { check: PasswordCheck }) {
  const { strength } = check
  if (strength === 'empty') {
    return (
      <ul className="-mt-2 list-disc space-y-0.5 pl-5 text-xs text-slate-500">
        {PASSWORD_RULES.map((rule) => (
          <li key={rule}>{rule}</li>
        ))}
      </ul>
    )
  }
  const level = LEVEL[strength]
  return (
    <div className="-mt-2 flex flex-col gap-1.5" aria-live="polite">
      <div className="flex items-center gap-2">
        <div className="flex flex-1 gap-1">
          {[1, 2, 3].map((i) => (
            <span
              key={i}
              className={clsx('h-1.5 flex-1 rounded-full', i <= level ? BAR_COLOR[strength] : 'bg-slate-200')}
            />
          ))}
        </div>
        <span className={clsx('w-14 text-right text-xs font-semibold', TEXT_COLOR[strength])}>
          {STRENGTH_LABEL[strength]}
        </span>
      </div>
      {check.problems.length > 0 ? (
        <ul className="list-disc space-y-0.5 pl-5 text-xs text-red-600">
          {check.problems.map((p) => (
            <li key={p}>{p}</li>
          ))}
        </ul>
      ) : strength === 'weak' ? (
        <p className="text-xs text-red-600">
          너무 쉬워요. 대·소문자, 숫자, 특수문자를 더 섞어 &lsquo;중간&rsquo; 이상으로 만들어주세요.
        </p>
      ) : (
        <p className="text-xs text-slate-500">사용할 수 있는 비밀번호입니다.</p>
      )}
    </div>
  )
}
