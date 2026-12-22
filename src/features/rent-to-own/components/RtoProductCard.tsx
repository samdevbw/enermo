import { Link } from 'react-router-dom'
import { MapPin } from 'lucide-react'
import { Button } from '@/components/ui'
import { formatMoney } from '../format'
import { quote } from '../ledger'
import { rtoLinks } from '../links'
import { findVendor } from '../mockData'
import type { RtoProduct } from '../types'
import { ProductImage } from './ProductImage'

interface Props {
  product: RtoProduct
  blocked: boolean
  onApply: () => void
}

/** Looks like the marketplace ProductCard, but priced per month. */
export function RtoProductCard({ product, blocked, onApply }: Props) {
  const vendor = findVendor(product.vendorId)
  const months = product.terms[product.terms.length - 1]!

  return (
    <article className="group flex flex-col overflow-hidden rounded-xl border border-gray-100 bg-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
      <Link to={rtoLinks.item(product.id)} tabIndex={-1} aria-hidden>
        <ProductImage product={product} />
      </Link>
      <div className="flex flex-1 flex-col p-4">
        <p className="mb-1 text-xs font-medium uppercase tracking-wide text-primary-600">{product.category}</p>
        <h3 className="mb-2 text-sm font-semibold leading-snug text-gray-900">
          <Link to={rtoLinks.item(product.id)} className="hover:text-primary-700">{product.title}</Link>
        </h3>
        {product.brand && <p className="mb-2 text-xs text-gray-500">{product.brand} · {product.model}</p>}
        {vendor && (
          <Link to={rtoLinks.vendor(vendor.id)} className="mb-3 flex items-center gap-1.5 text-xs text-gray-500 hover:text-primary-700">
            <MapPin size={12} className="shrink-0 text-gray-400" aria-hidden />
            {vendor.name} · {vendor.city}
          </Link>
        )}
        <div className="mt-auto border-t border-gray-50 pt-3">
          <p className="font-display text-lg font-bold text-gray-900">{formatMoney(quote(product.cashPrice, months).monthly)}</p>
          <p className="mb-3 text-xs text-gray-400">per month for {months} months · cash {formatMoney(product.cashPrice)}</p>
          {product.listingSlug && (
            <p className="mb-3 text-xs text-primary-800">Example terms only. This vendor does not offer them yet.</p>
          )}
          <Button size="sm" variant="outline" fullWidth disabled={blocked} onClick={onApply}>
            {blocked ? 'Locked' : 'See plans and apply'}
          </Button>
        </div>
      </div>
    </article>
  )
}
