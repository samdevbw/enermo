import { useState } from 'react'
import { Button, Modal } from '@/components/ui'
import { formatMoney, PAYMENT_METHODS } from '../format'
import { usePay } from '../hooks'
import type { PlanSummary } from '../ledger'
import type { PaymentMethod, Thebe } from '../types'

interface Props {
  planId: string
  summary: PlanSummary
  onClose: () => void
}

/**
 * Collects no card or wallet details on purpose. The live version must redirect
 * to the provider's hosted checkout so those never touch Enermo's code.
 */
export function PaymentModal({ planId, summary, onClose }: Props) {
  const nextAmount = summary.next ? summary.next.amount - summary.next.paid : 0
  const options: { label: string; amount: Thebe }[] = [
    { label: 'Catch up missed payments', amount: summary.arrears },
    { label: 'Next instalment', amount: summary.arrears + nextAmount },
    { label: 'Pay off the whole balance', amount: summary.balance },
  ].filter((o, i, all) => o.amount > 0 && all.findIndex((x) => x.amount === o.amount) === i)
  if (summary.arrears > 0 && options[1] && options[1].label === 'Next instalment') {
    options[1].label = 'Missed payments + next instalment'
  }

  const [amount, setAmount] = useState<Thebe>(options[0]?.amount ?? 0)
  const [method, setMethod] = useState<PaymentMethod>('orange_money')
  const pay = usePay()

  return (
    <Modal open onClose={onClose} title="Make a payment">
      <form
        className="space-y-5"
        onSubmit={(e) => {
          e.preventDefault()
          pay.mutate({ planId, amount, method }, { onSuccess: onClose })
        }}
      >
        <fieldset className="space-y-2">
          <legend className="mb-2 text-sm font-medium text-gray-700">How much?</legend>
          {options.map((o) => (
            <label key={o.label} className="flex cursor-pointer items-center justify-between gap-3 rounded-lg border border-gray-200 p-3 text-sm has-[:checked]:border-primary-500 has-[:checked]:bg-primary-50">
              <span className="flex items-center gap-2">
                <input type="radio" name="amount" checked={amount === o.amount} onChange={() => setAmount(o.amount)} />
                {o.label}
              </span>
              <span className="shrink-0 font-semibold">{formatMoney(o.amount)}</span>
            </label>
          ))}
        </fieldset>

        <fieldset>
          <legend className="mb-2 text-sm font-medium text-gray-700">Pay with</legend>
          <div className="grid grid-cols-2 gap-2">
            {(Object.keys(PAYMENT_METHODS) as PaymentMethod[]).map((m) => (
              <label key={m} className="flex cursor-pointer items-center gap-2 rounded-lg border border-gray-200 p-3 text-sm has-[:checked]:border-primary-500 has-[:checked]:bg-primary-50">
                <input type="radio" name="method" checked={method === m} onChange={() => setMethod(m)} />
                {PAYMENT_METHODS[m]}
              </label>
            ))}
          </div>
        </fieldset>

        {pay.error && <p role="alert" className="text-sm text-red-600">{pay.error.message}</p>}
        <Button type="submit" fullWidth size="lg" loading={pay.isPending}>
          Simulate payment of {formatMoney(amount)}
        </Button>
        <p className="text-center text-xs text-gray-500">Demo: no money is taken and no account details are asked for.</p>
      </form>
    </Modal>
  )
}
