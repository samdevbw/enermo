import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Button, Card, Spinner } from '@/components/ui'
import { Catalogue } from '../components/Catalogue'
import { DemoBanner } from '../components/DemoBanner'
import { PaymentModal } from '../components/PaymentModal'
import { ProductImage } from '../components/ProductImage'
import { PaymentHistory, Schedule } from '../components/Schedule'
import { formatDate, formatMoney } from '../format'
import { useResetDemo, useRtoState, useViewer } from '../hooks'
import { isOpen, summarise, todayInGaborone } from '../ledger'
import { rtoLinks } from '../links'
import { findProduct, findVendor } from '../mockData'
import type { Plan } from '../types'

export function CustomerRentToOwn() {
  const viewer = useViewer()
  const { data, isLoading, error } = useRtoState(viewer)
  const reset = useResetDemo()

  if (isLoading || !viewer) return <Spinner />
  if (error || !data) return <p role="alert" className="text-red-600">Could not load your plan.</p>

  const mine = data.plans.filter((p) => p.customerId === viewer.id && p.status !== 'declined')
  const current = mine.find(isOpen)
  const owned = mine.filter((p) => !isOpen(p))

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-gray-900">Rent-to-Own</h1>
        <p className="mt-1 text-sm text-gray-500">Use it now, pay monthly, own it after the last payment.</p>
      </div>

      <DemoBanner>
        <div className="flex shrink-0 gap-2">
          <Button size="sm" variant="ghost" onClick={() => reset.mutate({ viewer, withPlan: true })}>Sample history</Button>
          <Button size="sm" variant="ghost" onClick={() => reset.mutate({ viewer, withPlan: false })}>Start fresh</Button>
        </div>
      </DemoBanner>

      {current && <CurrentPlan plan={current} />}

      {owned.map((p) => (
        <Card key={p.id} padding="sm" className="border-forest-200 bg-forest-50">
          <p className="text-sm font-medium text-forest-800">
            Fully paid. {findProduct(p.productId)?.title} is yours.
          </p>
        </Card>
      ))}

      <Catalogue customer={viewer} blocked={!!current} />
    </div>
  )
}

function CurrentPlan({ plan }: { plan: Plan }) {
  const [paying, setPaying] = useState(false)
  const product = findProduct(plan.productId)
  const s = summarise(plan, todayInGaborone())
  const percent = Math.round((s.totalPaid / plan.totalPrice) * 100)

  if (plan.status === 'pending') {
    return (
      <Card>
        <h2 className="font-semibold text-gray-900">{product?.title}</h2>
        <p className="mt-1 text-sm text-gray-600">
          Application sent {formatDate(plan.appliedOn)}. Waiting for {findVendor(product?.vendorId)?.name} to approve it.
        </p>
      </Card>
    )
  }

  return (
    <>
      <Card className="space-y-4">
        {product?.imageUrl && <ProductImage product={product} className="max-w-sm" />}

        <div>
          <p className="text-xs uppercase tracking-wide text-gray-500">Your item · renting to own</p>
          <h2 className="font-display text-xl font-bold text-gray-900">
            {product && <Link to={rtoLinks.item(product.id)} className="hover:text-primary-700">{product.title}</Link>}
          </h2>
          {product && (
            <Link to={rtoLinks.vendor(product.vendorId)} className="text-sm text-gray-500 hover:text-primary-700">
              {findVendor(product.vendorId)?.name}
            </Link>
          )}
        </div>

        <div>
          <div className="h-3 overflow-hidden rounded-full bg-gray-100" role="progressbar" aria-label="Amount paid" aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100}>
            <div className="h-full rounded-full bg-forest-600 transition-all duration-500" style={{ width: `${percent}%` }} />
          </div>
          <p className="mt-2 text-sm text-gray-600">
            Paid <strong>{formatMoney(s.totalPaid)}</strong> of {formatMoney(plan.totalPrice)} · {formatMoney(s.balance)} left until it is yours
          </p>
        </div>

        {s.missedCount > 0 && (
          <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
            You missed {s.missedCount} payment{s.missedCount > 1 ? 's' : ''} ({formatMoney(s.arrears)}). Your next payment covers the oldest one first.
          </p>
        )}

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-gray-600">
            {s.next ? <>Next due <strong>{formatDate(s.next.dueDate)}</strong> · {formatMoney(s.next.amount - s.next.paid)}</> : 'The payment period has ended.'}
          </p>
          <Button onClick={() => setPaying(true)}>Make a payment</Button>
        </div>
      </Card>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <h2 className="mb-2 font-semibold text-gray-900">Month by month</h2>
          <Schedule instalments={s.schedule} />
        </Card>
        <Card className="self-start">
          <h2 className="mb-2 font-semibold text-gray-900">Payments you made</h2>
          <PaymentHistory payments={plan.payments} />
        </Card>
      </div>

      {paying && <PaymentModal planId={plan.id} summary={s} onClose={() => setPaying(false)} />}
    </>
  )
}
