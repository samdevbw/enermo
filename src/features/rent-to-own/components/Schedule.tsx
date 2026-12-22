import { Badge } from '@/components/ui'
import { formatDate, formatMoney, PAYMENT_METHODS } from '../format'
import type { Instalment, InstalmentState } from '../ledger'
import type { Payment } from '../types'

const LABELS: Record<InstalmentState, { text: string; variant: 'green' | 'yellow' | 'red' | 'blue' | 'gray' }> = {
  paid: { text: 'Paid', variant: 'green' },
  paid_late: { text: 'Paid late', variant: 'yellow' },
  missed: { text: 'Missed', variant: 'red' },
  due: { text: 'Next due', variant: 'blue' },
  upcoming: { text: 'Upcoming', variant: 'gray' },
}

export function Schedule({ instalments }: { instalments: Instalment[] }) {
  return (
    <ol className="divide-y divide-gray-100">
      {instalments.map((i) => (
        <li key={i.seq} className={`flex items-center justify-between gap-3 px-2 py-3 ${i.state === 'missed' ? 'rounded-lg bg-red-50' : ''}`}>
          <div>
            <p className="text-sm font-medium text-gray-900">{i.seq === 0 ? 'Deposit' : `Month ${i.seq}`}</p>
            <p className="text-xs text-gray-500">
              Due {formatDate(i.dueDate)}
              {i.paidOn && ` · paid ${formatDate(i.paidOn)}`}
              {i.paid > 0 && i.paid < i.amount && ` · ${formatMoney(i.paid)} paid so far`}
            </p>
          </div>
          <div className="flex shrink-0 flex-col items-end gap-1">
            <span className="text-sm font-semibold text-gray-900">{formatMoney(i.amount)}</span>
            <Badge variant={LABELS[i.state].variant}>{LABELS[i.state].text}</Badge>
          </div>
        </li>
      ))}
    </ol>
  )
}

export function PaymentHistory({ payments }: { payments: Payment[] }) {
  if (payments.length === 0) return <p className="py-3 text-sm text-gray-500">No payments yet.</p>
  return (
    <ul className="divide-y divide-gray-100">
      {[...payments].reverse().map((p) => (
        <li key={p.id} className="flex justify-between gap-3 py-3 text-sm">
          <div>
            <p className="text-gray-900">{PAYMENT_METHODS[p.method]}</p>
            <p className="text-xs text-gray-500">{formatDate(p.paidOn)} · {p.reference}</p>
          </div>
          <span className="shrink-0 font-semibold text-gray-900">{formatMoney(p.amount)}</span>
        </li>
      ))}
    </ul>
  )
}
