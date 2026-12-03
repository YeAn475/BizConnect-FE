import { type FormEvent, useCallback, useEffect, useState } from 'react'
import { toast } from 'sonner'
import { Building2, Landmark } from 'lucide-react'
import { companyApi } from '@/api/companyApi'
import { useAuthStore } from '@/stores/useAuthStore'
import { PageHeader } from '@/components/common/PageHeader'
import { Card } from '@/components/common/Card'
import { Input } from '@/components/common/Input'
import { Button } from '@/components/common/Button'
import { getErrorMessage } from '@/lib/errorMessage'
import { formatDate } from '@/lib/date'
import type { CompanyDetail, CompanyNumberItem } from '@/types/company'
import { usePermission } from '@/lib/permissions'
import { CompanyMembersCard } from './CompanyMembersCard'
import { JoinRequestsCard } from './JoinRequestsCard'

function NoPermissionHint({ text }: { text: string }) {
  return <p className="-mt-2 mb-4 text-xs text-slate-400">{text}</p>
}

/** 사업자등록번호 10자리는 000-00-00000 형태로 표시 */
function formatBizNo(value: string) {
  const digits = value.replace(/\D/g, '')
  return digits.length === 10 ? `${digits.slice(0, 3)}-${digits.slice(3, 5)}-${digits.slice(5)}` : value
}

function NumberList({
  items,
  loading,
  emptyText,
  format = (v) => v,
}: {
  items: CompanyNumberItem[]
  loading: boolean
  emptyText: string
  format?: (value: string) => string
}) {
  if (loading) return <p className="mb-4 text-sm text-slate-400">불러오는 중...</p>
  if (items.length === 0)
    return (
      <p className="mb-4 rounded-xl border border-dashed border-slate-200 px-4 py-3 text-sm text-slate-400">
        {emptyText}
      </p>
    )
  return (
    <ul className="mb-4 divide-y divide-slate-100 rounded-xl border border-slate-100">
      {items.map((item) => (
        <li key={item.id} className="flex items-center justify-between px-4 py-2.5">
          <span className="font-mono text-sm font-semibold tracking-wide text-slate-800">{format(item.number)}</span>
          {item.createdAt && <span className="text-xs text-slate-400">{formatDate(item.createdAt)} 등록</span>}
        </li>
      ))}
    </ul>
  )
}

export function CompanyInfoPage() {
  const companyName = useAuthStore((s) => s.user?.companyName ?? '')
  // 권한이 없으면 폼을 비활성화 (조회 페이지 자체는 누구나 볼 수 있음)
  const canEditCompany = usePermission('editCompany')
  const canRegisterDocs = usePermission('registerCompanyDocs')
  const canManageCompany = usePermission('manageCompany')

  const [form, setForm] = useState({
    companyName,
    branchName: '',
    affiliationName: '',
    companyAddress: '',
    companyPhone: '',
  })
  const [saving, setSaving] = useState(false)

  const [detail, setDetail] = useState<CompanyDetail | null>(null)
  const [detailLoading, setDetailLoading] = useState(true)

  const loadDetail = useCallback(async () => {
    try {
      const data = await companyApi.me()
      setDetail(data)
      return data
    } catch (error) {
      toast.error(getErrorMessage(error))
      return null
    } finally {
      setDetailLoading(false)
    }
  }, [])

  // 처음 들어올 때 저장된 회사 정보로 수정 폼을 채움
  useEffect(() => {
    loadDetail().then((data) => {
      if (!data) return
      setForm({
        companyName: data.companyName ?? '',
        affiliationName: data.affiliationName ?? '',
        branchName: data.branchName ?? '',
        companyAddress: data.address ?? '',
        companyPhone: data.phoneNumber ?? '',
      })
    })
  }, [loadDetail])

  const [accountNumber, setAccountNumber] = useState('')
  const [registrationNumber, setRegistrationNumber] = useState('')
  const [savingAccount, setSavingAccount] = useState(false)
  const [savingRegistration, setSavingRegistration] = useState(false)

  function update<K extends keyof typeof form>(key: K, value: string) {
    setForm((f) => ({ ...f, [key]: value }))
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setSaving(true)
    try {
      await companyApi.update(form)
      toast.success('회사 정보가 수정되었습니다.')
      loadDetail()
    } catch (error) {
      toast.error(getErrorMessage(error))
    } finally {
      setSaving(false)
    }
  }

  async function handleAccountSubmit(e: FormEvent) {
    e.preventDefault()
    setSavingAccount(true)
    try {
      await companyApi.registerAccount(accountNumber)
      toast.success('법인 계좌가 등록되었습니다.')
      setAccountNumber('')
      loadDetail()
    } catch (error) {
      toast.error(getErrorMessage(error))
    } finally {
      setSavingAccount(false)
    }
  }

  async function handleRegistrationSubmit(e: FormEvent) {
    e.preventDefault()
    setSavingRegistration(true)
    try {
      await companyApi.registerBusinessRegistration(registrationNumber)
      toast.success('사업자등록번호가 등록되었습니다.')
      setRegistrationNumber('')
      loadDetail()
    } catch (error) {
      toast.error(getErrorMessage(error))
    } finally {
      setSavingRegistration(false)
    }
  }

  return (
    <div className="mx-auto max-w-2xl">
      <PageHeader title="우리 회사" description="구성원과 가입 요청을 확인하고, 회사 정보를 관리합니다." />

      {canManageCompany && <JoinRequestsCard />}
      <CompanyMembersCard />

      <Card className="mb-6">
        <h2 className="mb-4 text-sm font-semibold text-slate-900">회사 정보 수정</h2>
        {!canEditCompany && <NoPermissionHint text="회사관리자만 수정할 수 있습니다." />}
        <form onSubmit={handleSubmit}>
          <fieldset disabled={!canEditCompany} className="flex flex-col gap-4">
            <Input
              label="회사명"
              value={form.companyName}
              onChange={(e) => update('companyName', e.target.value)}
              required
            />
            <Input
              label="소속(그룹)명"
              help={
                '회사가 속한 브랜드·그룹 이름입니다.\n예) 롯데시네마, 이마트, CJ CGV\n단독 회사라면 회사명과 같게 적어주세요.'
              }
              placeholder="예) 롯데시네마"
              value={form.affiliationName}
              onChange={(e) => update('affiliationName', e.target.value)}
              required
            />
            <Input
              label="지점명"
              help={
                "같은 소속 안에서 이 회사를 구분하는 지점 이름입니다.\n예) 노원점, 강남점, 본사\n지점이 따로 없으면 '본사'라고 적어주세요."
              }
              placeholder="예) 노원점"
              value={form.branchName}
              onChange={(e) => update('branchName', e.target.value)}
              required
            />
            <Input
              label="주소"
              value={form.companyAddress}
              onChange={(e) => update('companyAddress', e.target.value)}
              required
            />
            <Input
              label="전화번호"
              value={form.companyPhone}
              onChange={(e) => update('companyPhone', e.target.value)}
              required
            />
            <Button type="submit" loading={saving} className="self-start">
              저장
            </Button>
          </fieldset>
        </form>
      </Card>

      <Card className="mb-6">
        <h2 className="mb-4 flex items-center gap-2 text-sm font-semibold text-slate-900">
          <Building2 className="h-4 w-4 text-brand-600" strokeWidth={2} />
          사업자등록번호
          {detail && <span className="text-xs font-medium text-slate-400">{detail.registrations.length}건</span>}
        </h2>
        <NumberList
          items={detail?.registrations ?? []}
          loading={detailLoading}
          emptyText="등록된 사업자등록번호가 없습니다."
          format={formatBizNo}
        />
        {canRegisterDocs ? (
          <form onSubmit={handleRegistrationSubmit} className="flex items-end gap-3">
            <Input
              label="새 사업자등록번호"
              placeholder="예) 123-45-67890"
              value={registrationNumber}
              onChange={(e) => setRegistrationNumber(e.target.value)}
              required
              className="flex-1"
            />
            <Button type="submit" loading={savingRegistration}>
              등록
            </Button>
          </form>
        ) : (
          <p className="text-xs text-slate-400">등록은 회사관리자만 할 수 있습니다.</p>
        )}
      </Card>

      <Card>
        <h2 className="mb-4 flex items-center gap-2 text-sm font-semibold text-slate-900">
          <Landmark className="h-4 w-4 text-brand-600" strokeWidth={2} />
          법인 계좌
          {detail && <span className="text-xs font-medium text-slate-400">{detail.accounts.length}건</span>}
        </h2>
        <NumberList items={detail?.accounts ?? []} loading={detailLoading} emptyText="등록된 법인 계좌가 없습니다." />
        {canRegisterDocs ? (
          <form onSubmit={handleAccountSubmit} className="flex items-end gap-3">
            <Input
              label="새 계좌번호"
              placeholder="예) 국민 123456-01-234567"
              value={accountNumber}
              onChange={(e) => setAccountNumber(e.target.value)}
              required
              className="flex-1"
            />
            <Button type="submit" loading={savingAccount}>
              등록
            </Button>
          </form>
        ) : (
          <p className="text-xs text-slate-400">등록은 회사관리자만 할 수 있습니다.</p>
        )}
      </Card>
    </div>
  )
}
