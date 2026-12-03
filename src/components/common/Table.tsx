import type { ReactNode } from 'react'
import { EmptyState } from './EmptyState'

export interface Column<T> {
  key: string
  header: string
  render: (row: T) => ReactNode
  className?: string
}

interface TableProps<T> {
  columns: Column<T>[]
  rows: T[]
  rowKey: (row: T) => string | number
  onRowClick?: (row: T) => void
  emptyMessage?: string
  // 비어 있을 때 다음에 할 일 안내 (한 줄 설명 + 버튼)
  emptyHint?: string
  emptyAction?: ReactNode
}

export function Table<T>({
  columns,
  rows,
  rowKey,
  onRowClick,
  emptyMessage = '데이터가 없습니다.',
  emptyHint,
  emptyAction,
}: TableProps<T>) {
  if (rows.length === 0) {
    return <EmptyState title={emptyMessage} description={emptyHint} action={emptyAction} />
  }

  return (
    <div className="overflow-x-auto rounded-2xl border border-slate-200/80 bg-white shadow-card">
      <table className="w-full min-w-max text-left text-sm">
        <thead>
          <tr className="border-b border-slate-200/80 bg-slate-50/70 text-[12.5px] font-semibold text-slate-500">
            {columns.map((col) => (
              <th key={col.key} className={`whitespace-nowrap px-5 py-3 ${col.className ?? ''}`}>
                {col.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr
              key={rowKey(row)}
              onClick={onRowClick ? () => onRowClick(row) : undefined}
              className={`border-b border-slate-100 transition-colors last:border-0 ${onRowClick ? 'cursor-pointer hover:bg-brand-50/50' : 'hover:bg-slate-50/60'}`}
            >
              {columns.map((col) => (
                <td key={col.key} className={`whitespace-nowrap px-5 py-3.5 text-slate-700 ${col.className ?? ''}`}>
                  {col.render(row)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
