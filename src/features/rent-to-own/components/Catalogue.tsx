import { useState } from 'react'
import { Button, Card, Modal } from '@/components/ui'
import { formatMoney } from '../format'
import { useApply } from '../hooks'
import { quote } from '../ledger'
import { RTO_PRODUCTS } from '../mockData'
import { ProductImage } from './ProductImage'
import type { Customer, RtoProduct, TermMonths } from '../types'

export function Catalogue({ customer, blocked }: { customer: Customer; blocked: boolean }) {
  const [selected, setSelected] = useState<RtoProduct | null>(null)

  return (
    <section aria-labelledby="catalogue-heading" className="space-y-3">
      <div>
        <h2 id="catalogue-heading" className="font-semibold text-gray-900">Items you can rent to own</h2>
        <p className="text-sm text-gray-500">
          {blocked
            ? 'One item at a time. You can apply again once your current item is fully paid.'
            : 'Pay a deposit, then monthly. The item becomes yours after the last payment.'}
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {RTO_PRODUCTS.map((p) => {
          const longest = p.terms[p.terms.length - 1]!
          return (
            <Card key={p.id} padding="sm" className="flex flex-col">
              <ProductImage product={p} className="mb-3" />
              <h3 className="font-semibold text-gray-900">{p.title}</h3>
              <p className="mt-1 flex-1 text-sm text-gray-500">{p.summary}</p>
              <p className="mt-3 text-lg font-bold text-gray-900">
                {formatMoney(quote(p.cashPrice, longest).monthly)}
                <span className="text-sm font-normal text-gray-500"> / month for {longest} months</span>
              </p>
              <p className="mb-3 text-xs text-gray-500">Cash price {formatMoney(p.cashPrice)} · {p.vendorName}</p>
              <Button size="sm" variant="outline" disabled={blocked} onClick={() => setSelected(p)}>
                {blocked ? 'Locked' : 'See plans and apply'}
              </Button>
            </Card>
          )
        })}
      </div>

      {selected && <ApplyModal product={selected} customer={customer} onClose={() => setSelected(null)} />}
    </section>
  )
}

function ApplyModal({ product, customer, onClose }: { product: RtoProduct; customer: Customer; onClose: () => void }) {
  const [months, setMonths] = useState<TermMonths>(product.terms[0]!)
  const [agreed, setAgreed] = useState(false)
  const apply = useApply()
  const q = quote(product.cashPrice, months)

  return (
    <Modal open onClose={onClose} title={product.title}>
      <form
        className="space-y-4"
        onSubmit={(e) => {
          e.preventDefault()
          apply.mutate({ customer, productId: product.id, months }, { onSuccess: onClose })
        }}
      >
        <fieldset>
          <legend className="mb-2 text-sm font-medium text-gray-700">Pay over</legend>
          <div className="flex gap-2">
            {product.terms.map((t) => (
              <label key={t} className="flex-1 cursor-pointer rounded-lg border border-gray-200 p-3 text-center text-sm has-[:checked]:border-primary-500 has-[:checked]:bg-primary-50">
                <input type="radio" name="term" className="sr-only" checked={months === t} onChange={() => setMonths(t)} />
                {t} months
              </label>
            ))}
          </div>
        </fieldset>

        <dl className="space-y-2 rounded-lg bg-gray-50 p-4 text-sm">
          {([
            ['Cash price', q.totalPrice - q.extraOverCash],
            ['Deposit on approval', q.deposit],
            [`Monthly, ${months} times (last may be smaller)`, q.monthly],
            ['Total you will pay', q.totalPrice],
            ['More than paying cash', q.extraOverCash],
          ] as const).map(([label, value]) => (
            <div key={label} className="flex justify-between gap-3">
              <dt className="text-gray-600">{label}</dt>
              <dd className="shrink-0 font-semibold text-gray-900">{formatMoney(value)}</dd>
            </div>
          ))}
        </dl>

        <label className="flex items-start gap-2 text-sm text-gray-700">
          <input type="checkbox" className="mt-1" checked={agreed} onChange={(e) => setAgreed(e.target.checked)} />
          I understand I am renting to own: the item is not mine until I have paid the full total.
        </label>

        {apply.error && <p role="alert" className="text-sm text-red-600">{apply.error.message}</p>}
        <Button type="submit" fullWidth size="lg" disabled={!agreed} loading={apply.isPending}>Send application</Button>
      </form>
    </Modal>
  )
}
