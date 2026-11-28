/**
 * 비밀번호 정책 — 백엔드 common/PasswordPolicy.java 와 규칙을 반드시 같게 유지할 것.
 * 화면에서 바로 강도를 보여주기 위한 용도이고, 최종 판단은 서버가 한다.
 */
export type PasswordStrength = 'empty' | 'invalid' | 'weak' | 'medium' | 'strong'

export interface PasswordCheck {
  strength: PasswordStrength
  problems: string[]
  acceptable: boolean
}

export const PASSWORD_MIN_LENGTH = 8
const PASSWORD_MAX_LENGTH = 64
const SEQUENCE_LIMIT = 4
const REPEAT_LIMIT = 3
const KEYBOARD_ROWS = ['1234567890', 'qwertyuiop', 'asdfghjkl', 'zxcvbnm']
const COMMON_PASSWORDS = new Set([
  'password',
  'password1',
  'password12',
  'password123',
  'passw0rd',
  'p@ssw0rd',
  'p@ssword',
  'qwer1234',
  'qwer1234!',
  'asdf1234',
  'zxcv1234',
  '1q2w3e4r',
  '1q2w3e4r!',
  '1q2w3e4r5t',
  'q1w2e3r4',
  'q1w2e3r4!',
  'zaq12wsx',
  '1qaz2wsx',
  'abc12345',
  'abcd1234',
  'abcd1234!',
  'admin123',
  'admin1234',
  'iloveyou',
  'iloveyou1',
  'welcome1',
  'welcome123',
  'letmein1',
  'sunshine',
  'football',
  'baseball',
  'dragon12',
  'monkey12',
  'master12',
  'superman',
  'qwertyui',
  'asdfghjk',
  '11111111',
  '12345678',
  '123456789',
  '1234567890',
  '87654321',
  '00000000',
  'a1234567',
  'aa123456',
  'test1234',
  'test1234!',
  'bizconnect',
  'bizconnect1',
])

export const PASSWORD_RULES = [
  `${PASSWORD_MIN_LENGTH}자 이상, 공백 없이`,
  '영문 대·소문자, 숫자, 특수문자 중 3가지 이상 섞기',
  '1234·abcd·qwer 같은 연속 4자리, aaa 같은 같은 문자 3번 연속 금지',
  '자주 쓰는 비밀번호, 이메일 아이디 포함 금지',
]

export const STRENGTH_LABEL: Record<Exclude<PasswordStrength, 'empty'>, string> = {
  invalid: '사용 불가',
  weak: '쉬움',
  medium: '중간',
  strong: '어려움',
}

const isAlnum = (c: string) => /[a-z0-9]/.test(c)

function hasSequence(lower: string) {
  let up = 1
  let down = 1
  for (let i = 1; i < lower.length; i++) {
    const prev = lower.charCodeAt(i - 1)
    const cur = lower.charCodeAt(i)
    const sameKind = isAlnum(lower[i - 1]) && isAlnum(lower[i])
    up = sameKind && cur === prev + 1 ? up + 1 : 1
    down = sameKind && cur === prev - 1 ? down + 1 : 1
    if (up >= SEQUENCE_LIMIT || down >= SEQUENCE_LIMIT) return true
  }
  return KEYBOARD_ROWS.some((row) => {
    const reversed = [...row].reverse().join('')
    for (let i = 0; i + SEQUENCE_LIMIT <= row.length; i++) {
      if (lower.includes(row.slice(i, i + SEQUENCE_LIMIT)) || lower.includes(reversed.slice(i, i + SEQUENCE_LIMIT)))
        return true
    }
    return false
  })
}

function hasRepeat(password: string) {
  let run = 1
  for (let i = 1; i < password.length; i++) {
    run = password[i] === password[i - 1] ? run + 1 : 1
    if (run >= REPEAT_LIMIT) return true
  }
  return false
}

function characterTypes(password: string) {
  return [/[a-z]/, /[A-Z]/, /[0-9]/, /[^a-zA-Z0-9]/].filter((re) => re.test(password)).length
}

export function checkPassword(password: string, email?: string): PasswordCheck {
  if (!password) return { strength: 'empty', problems: [], acceptable: false }
  const lower = password.toLowerCase()
  const problems: string[] = []
  if (password.length < PASSWORD_MIN_LENGTH) problems.push(`${PASSWORD_MIN_LENGTH}자 이상이어야 합니다.`)
  if (password.length > PASSWORD_MAX_LENGTH) problems.push(`${PASSWORD_MAX_LENGTH}자 이하여야 합니다.`)
  if (/\s/.test(password)) problems.push('공백을 쓸 수 없습니다.')
  if (hasSequence(lower)) problems.push('연속된 숫자·문자(1234, abcd, qwer 등)를 4자리 이상 쓸 수 없습니다.')
  if (hasRepeat(password)) problems.push('같은 문자를 3번 이상 연속해서 쓸 수 없습니다.')
  if (COMMON_PASSWORDS.has(lower)) problems.push('너무 흔한 비밀번호입니다.')
  const emailId = (email ?? '').split('@')[0].toLowerCase()
  if (emailId.length >= 4 && lower.includes(emailId)) problems.push('이메일 아이디를 넣을 수 없습니다.')
  if (problems.length > 0) return { strength: 'invalid', problems, acceptable: false }

  const types = characterTypes(password)
  const length = password.length
  let strength: PasswordStrength
  if ((types === 4 && length >= 10) || (types >= 3 && length >= 12)) strength = 'strong'
  else if (types >= 3 || (types === 2 && length >= 10)) strength = 'medium'
  else strength = 'weak'
  return { strength, problems, acceptable: strength === 'medium' || strength === 'strong' }
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
export function isEmail(value: string) {
  return EMAIL_PATTERN.test(value.trim())
}
