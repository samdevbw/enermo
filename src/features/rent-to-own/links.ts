export const rtoLinks = {
  item: (productId: string) => `/rent-to-own/items/${productId}`,
  vendor: (vendorId: string) => `/rent-to-own/vendors/${vendorId}`,
  customer: (customerId: string) => `/vendor/rent-to-own/customers/${customerId}`,
}
