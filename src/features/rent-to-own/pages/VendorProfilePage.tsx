import { Link, useParams } from 'react-router-dom'
import { EmptyState, Spinner } from '@/components/ui'
import { Catalogue } from '../components/Catalogue'
import { DemoBanner } from '../components/DemoBanner'
import { useRtoState, useViewer } from '../hooks'
import { isOpen } from '../ledger'
import { findVendor, RTO_PRODUCTS } from '../mockData'

export function VendorProfilePage() {
  const viewer = useViewer()
  const { data } = useRtoState(viewer)
  const vendor = findVendor(useParams().vendorId)

  if (!vendor) return <EmptyState title="Vendor not found" />
  if (!viewer || !data) return <Spinner />

  return (
    <div className="space-y-6">
      <Link to="/rent-to-own" className="text-sm text-primary-600 hover:underline">Back to Rent-to-Own</Link>
      <div>
        <h1 className="font-display text-2xl font-bold text-gray-900">{vendor.name}</h1>
        <p className="text-sm text-gray-500">{vendor.city} · sample vendor</p>
      </div>
      <DemoBanner />
      <Catalogue
        customer={viewer}
        blocked={data.plans.some((p) => p.customerId === viewer.id && isOpen(p))}
        products={RTO_PRODUCTS.filter((p) => p.vendorId === vendor.id)}
      />
    </div>
  )
}
