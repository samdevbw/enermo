import { Link, useParams } from 'react-router-dom'
import { Card, EmptyState, Spinner } from '@/components/ui'
import { DemoBanner } from '../components/DemoBanner'
import { PaymentHistory, Schedule } from '../components/Schedule'
import { formatMoney } from '../format'
import { useRtoState } from '../hooks'
import { summarise, todayInGaborone } from '../ledger'
import { rtoLinks } from '../links'
import { findProduct, findVendor } from '../mockData'

export function CustomerProfilePage() {
  const { customerId } = useParams()
  const { data, isLoading } = useRtoState()

  if (isLoading) return <Spinner />
  const customer = data?.customers.find((c) => c.id === customerId)
  if (!data || !customer) return <EmptyState title="Customer not found" />

  const plans = data.plans.filter((p) => p.customerId === customer.id && p.status !== 'declined')

  return (
    <div className="space-y-6">
      <Link to="/vendor/rent-to-own" className="text-sm text-primary-600 hover:underline">Back to customers</Link>
      <div>
        <h1 className="font-display text-2xl font-bold text-gray-900">{customer.name}</h1>
        <p className="text-sm text-gray-500">
          {customer.phone && <a href={`tel:${customer.phone.replace(/\s/g, '')}`} className="text-primary-600 hover:underline">{customer.phone}</a>}
          {customer.location && ` · ${customer.location}`}
        </p>
      </div>
      <DemoBanner />
      {plans.length === 0 && <EmptyState title="No rent-to-own items" />}
      {plans.map((plan) => {
        const product = findProduct(plan.productId)
        const vendor = findVendor(product?.vendorId)
        const s = summarise(plan, todayInGaborone())
        return (
          <Card key={plan.id} className="space-y-4">
            <div>
              {product && <Link to={rtoLinks.item(product.id)} className="font-semibold text-gray-900 hover:text-primary-700">{product.title}</Link>}
              {vendor && <p className="text-xs"><Link to={rtoLinks.vendor(vendor.id)} className="text-gray-500 hover:text-primary-700">{vendor.name}</Link></p>}
              <p className="mt-1 text-sm text-gray-600">
                {plan.status === 'pending' ? 'Application awaiting approval' : `Paid ${formatMoney(s.totalPaid)} of ${formatMoney(plan.totalPrice)} · ${s.missedCount} missed`}
              </p>
            </div>
            {s.schedule.length > 0 && <Schedule instalments={s.schedule} />}
            <div>
              <h2 className="font-semibold text-gray-900">Payments received</h2>
              <PaymentHistory payments={plan.payments} />
            </div>
          </Card>
        )
      })}
    </div>
  )
}
