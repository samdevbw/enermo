import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Search, Users, AlertTriangle, Wallet } from 'lucide-react'
import { Badge, Button, Card, EmptyState, Input, Modal, Spinner, StatCard } from '@/components/ui'
import { DemoBanner } from '../components/DemoBanner'
import { PaymentHistory, Schedule } from '../components/Schedule'
import { formatMoney } from '../format'
import { useDecide, useRtoState } from '../hooks'
import { isOpen, summarise, todayInGaborone, type PlanSummary } from '../ledger'
import { rtoLinks } from '../links'
import { findProduct, findVendor } from '../mockData'
import type { Customer, Plan, RtoProduct } from '../types'

type Filter = 'all' | 'applications' | 'behind' | 'on_track' | 'completed'

const FILTERS: Record<Filter, string> = {
  all: 'All', applications: 'Applications', behind: 'Behind', on_track: 'On track', completed: 'Fully paid',
}

interface Row {
  plan: Plan
  customer: Customer
  product: RtoProduct
  summary: PlanSummary
  status: Exclude<Filter, 'all'>
}

function statusOf(plan: Plan, s: PlanSummary): Row['status'] {
  if (plan.status === 'pending') return 'applications'
  if (s.completed) return 'completed'
  return s.missedCount > 0 ? 'behind' : 'on_track'
}

function StatusBadge({ row }: { row: Row }) {
  if (row.status === 'applications') return <Badge variant="yellow">Awaiting approval</Badge>
  if (row.status === 'completed') return <Badge variant="green">Fully paid</Badge>
  if (row.status === 'behind') return <Badge variant="red">{row.summary.missedCount} missed</Badge>
  return <Badge variant="blue">On track</Badge>
}

export function VendorRentToOwn() {
  const { data, isLoading, error } = useRtoState()
  const decide = useDecide()
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState<Filter>('all')
  const [openId, setOpenId] = useState<string | null>(null)

  if (isLoading) return <Spinner />
  if (error || !data) return <p role="alert" className="text-red-600">Could not load customers.</p>

  const today = todayInGaborone()
  // Demo: every vendor sees all sample plans. Live data must be limited by RLS.
  const rows: Row[] = data.plans.flatMap((plan) => {
    const customer = data.customers.find((c) => c.id === plan.customerId)
    const product = findProduct(plan.productId)
    if (!customer || !product || plan.status === 'declined') return []
    const summary = summarise(plan, today)
    return [{ plan, customer, product, summary, status: statusOf(plan, summary) }]
  })

  const term = search.trim().toLowerCase()
  const visible = rows.filter((r) =>
    (filter === 'all' || r.status === filter) &&
    `${r.customer.name} ${r.customer.phone} ${r.customer.location} ${r.product.title}`.toLowerCase().includes(term))
  const selected = rows.find((r) => r.plan.id === openId)

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-gray-900">Rent-to-Own</h1>
        <p className="mt-1 text-sm text-gray-500">Who has your products, and how their payments are going.</p>
      </div>

      <DemoBanner />

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Customers paying" value={rows.filter((r) => r.plan.status === 'active' && isOpen(r.plan)).length} icon={<Users size={20} />} color="blue" />
        <StatCard label="Behind on payments" value={rows.filter((r) => r.status === 'behind').length} icon={<AlertTriangle size={20} />} color="red" />
        <StatCard label="Overdue amount" value={formatMoney(rows.reduce((sum, r) => sum + r.summary.arrears, 0))} icon={<Wallet size={20} />} color="yellow" />
      </div>

      <div className="space-y-3">
        <div className="relative">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" aria-hidden />
          <Input aria-label="Search customers or products" placeholder="Search name, phone, town or product" className="pl-9" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <div className="flex flex-wrap gap-2">
          {(Object.keys(FILTERS) as Filter[]).map((f) => (
            <Button key={f} size="sm" variant={filter === f ? 'primary' : 'ghost'} aria-pressed={filter === f} onClick={() => setFilter(f)}>
              {FILTERS[f]}
            </Button>
          ))}
        </div>
      </div>

      {visible.length === 0 ? (
        <EmptyState title="Nothing matches" description="Try another name, product or filter." />
      ) : (
        <ul className="space-y-3">
          {visible.map((r) => (
            <li key={r.plan.id}>
              <Card padding="sm">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <Link to={rtoLinks.customer(r.customer.id)} className="font-semibold text-gray-900 underline-offset-2 hover:text-primary-700 hover:underline">{r.customer.name}</Link>
                      <StatusBadge row={r} />
                    </div>
                    <p className="text-sm">
                      <Link to={rtoLinks.item(r.product.id)} className="text-primary-600 hover:underline">{r.product.title}</Link>
                      {' · '}
                      <Link to={rtoLinks.vendor(r.product.vendorId)} className="text-gray-500 hover:underline">{findVendor(r.product.vendorId)?.name}</Link>
                    </p>
                    <p className="text-xs text-gray-500">
                      {[r.customer.phone, r.customer.location].filter(Boolean).join(' · ')}
                    </p>
                    <p className="text-xs text-gray-500">
                      Paid {formatMoney(r.summary.totalPaid)} of {formatMoney(r.plan.totalPrice)} over {r.plan.months} months
                    </p>
                  </div>
                  <div className="flex shrink-0 gap-2">
                    {r.status === 'applications' && (
                      <>
                        <Button size="sm" variant="secondary" disabled={decide.isPending} onClick={() => decide.mutate({ planId: r.plan.id, decision: 'active' })}>Approve</Button>
                        <Button size="sm" variant="ghost" disabled={decide.isPending} onClick={() => decide.mutate({ planId: r.plan.id, decision: 'declined' })}>Decline</Button>
                      </>
                    )}
                    <Button size="sm" variant="outline" onClick={() => setOpenId(r.plan.id)}>View</Button>
                  </div>
                </div>
              </Card>
            </li>
          ))}
        </ul>
      )}

      {selected && (
        <Modal open onClose={() => setOpenId(null)} title={`${selected.customer.name} · ${selected.product.title}`}>
          {selected.summary.schedule.length > 0 ? <Schedule instalments={selected.summary.schedule} /> : <p className="text-sm text-gray-600">No schedule yet: approve the application first.</p>}
          <h3 className="mb-1 mt-5 font-semibold text-gray-900">Payments received</h3>
          <PaymentHistory payments={selected.plan.payments} />
        </Modal>
      )}
    </div>
  )
}
