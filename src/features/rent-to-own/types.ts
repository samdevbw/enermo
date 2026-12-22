export type PaymentMethod = 'orange_money' | 'myzaka' | 'card' | 'paypal'
export type PlanStatus = 'pending' | 'active' | 'declined'
export type TermMonths = 6 | 12 | 18

/** All money is held in thebe (integer) so instalments never suffer float drift. */
export type Thebe = number

/** Calendar date, YYYY-MM-DD. Lexicographic order equals date order. */
export type IsoDate = string

export interface RtoProduct {
  id: string
  title: string
  summary: string
  cashPrice: Thebe
  vendorId: string
  category: string
  terms: TermMonths[]
  imageUrl?: string
  brand?: string
  model?: string
  /** Set when the item is a real marketplace listing: links go to its public page. */
  listingSlug?: string
}

export interface RtoVendor {
  id: string
  name: string
  city: string
  /** True for a real marketplace vendor, as opposed to a demo one. */
  listed?: boolean
}

export interface Customer {
  id: string
  name: string
  phone: string
  location: string
}

export interface Payment {
  id: string
  amount: Thebe
  method: PaymentMethod
  paidOn: IsoDate
  reference: string
}

export interface Plan {
  id: string
  customerId: string
  productId: string
  status: PlanStatus
  appliedOn: IsoDate
  /** Set on approval: the deposit is due this day, instalments monthly after it. */
  startDate: IsoDate | null
  months: TermMonths
  deposit: Thebe
  totalPrice: Thebe
  payments: Payment[]
}

export interface RtoState {
  customers: Customer[]
  plans: Plan[]
}
