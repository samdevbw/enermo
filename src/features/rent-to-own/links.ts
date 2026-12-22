import { findProduct, findVendor } from './mockData'

/** Real listings open their marketplace pages; demo items open demo pages. */
export const rtoLinks = {
  item: (productId: string) => {
    const slug = findProduct(productId)?.listingSlug
    return slug ? `/product/${slug}` : `/rent-to-own/items/${productId}`
  },
  vendor: (vendorId: string) =>
    findVendor(vendorId)?.listed ? `/vendors/${vendorId}` : `/rent-to-own/vendors/${vendorId}`,
  customer: (customerId: string) => `/vendor/rent-to-own/customers/${customerId}`,
}
