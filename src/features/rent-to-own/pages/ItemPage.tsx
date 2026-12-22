import { Link, useParams } from 'react-router-dom'
import { Card, EmptyState, Spinner } from '@/components/ui'
import { Catalogue } from '../components/Catalogue'
import { DemoBanner } from '../components/DemoBanner'
import { ProductImage } from '../components/ProductImage'
import { useRtoState, useViewer } from '../hooks'
import { isOpen } from '../ledger'
import { rtoLinks } from '../links'
import { findProduct, findVendor } from '../mockData'

export function ItemPage() {
  const viewer = useViewer()
  const { data } = useRtoState(viewer)
  const product = findProduct(useParams().productId)

  if (!product) return <EmptyState title="Item not found" />
  if (!viewer || !data) return <Spinner />

  const vendor = findVendor(product.vendorId)
  const blocked = data.plans.some((p) => p.customerId === viewer.id && isOpen(p))

  return (
    <div className="space-y-6">
      <Link to="/rent-to-own" className="text-sm text-primary-600 hover:underline">Back to Rent-to-Own</Link>
      <DemoBanner />
      <Card padding="none" className="grid overflow-hidden md:grid-cols-2">
        <ProductImage product={product} />
        <div className="p-6">
          <p className="text-xs font-medium uppercase tracking-wide text-primary-600">{product.category}</p>
          <h1 className="font-display text-2xl font-bold text-gray-900">{product.title}</h1>
          <p className="mt-2 text-sm text-gray-600">{product.summary}</p>
          {vendor && (
            <p className="mt-4 text-sm text-gray-500">
              Sold by <Link to={rtoLinks.vendor(vendor.id)} className="font-medium text-primary-600 hover:underline">{vendor.name}</Link> · {vendor.city}
            </p>
          )}
        </div>
      </Card>
      <Catalogue customer={viewer} blocked={blocked} products={[product]} />
    </div>
  )
}
