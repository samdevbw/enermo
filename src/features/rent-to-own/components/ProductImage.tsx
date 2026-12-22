import { Package } from 'lucide-react'
import type { RtoProduct } from '../types'

/** Fixed 4:3 box, as on the marketplace,, so cards line up whether or not a product has a picture. */
export function ProductImage({ product, className = '' }: { product: RtoProduct; className?: string }) {
  return (
    <div className={`flex aspect-[4/3] items-center justify-center overflow-hidden bg-gray-100 ${className}`}>
      {product.imageUrl ? (
        <img src={product.imageUrl} alt={`Illustration of the ${product.title}`} className="h-full w-full object-cover" />
      ) : (
        <Package size={32} className="text-gray-300" aria-hidden />
      )}
    </div>
  )
}
