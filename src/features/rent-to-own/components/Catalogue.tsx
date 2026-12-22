import { useState } from 'react'
import { RTO_PRODUCTS } from '../mockData'
import type { Customer, RtoProduct } from '../types'
import { ApplyModal } from './ApplyModal'
import { RtoProductCard } from './RtoProductCard'

interface Props {
  customer: Customer
  blocked: boolean
  products?: RtoProduct[]
}

export function Catalogue({ customer, blocked, products = RTO_PRODUCTS }: Props) {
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
        {products.map((p) => (
          <RtoProductCard key={p.id} product={p} blocked={blocked} onApply={() => setSelected(p)} />
        ))}
      </div>

      {selected && <ApplyModal product={selected} customer={customer} onClose={() => setSelected(null)} />}
    </section>
  )
}
