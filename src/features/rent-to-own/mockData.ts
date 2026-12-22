// DEMO DATA. People, payments and payment terms are invented. Items with a
// listingSlug copy a real listing's details; its vendor has not offered terms.
import { addMonths, quote } from './ledger'
import type { Customer, IsoDate, Payment, PaymentMethod, Plan, RtoProduct, RtoState, RtoVendor, TermMonths } from './types'

export const RTO_VENDORS: RtoVendor[] = [
  { id: 'solar-shop', name: 'Demo Solar Shop', city: 'Gaborone' },
  { id: 'green-cooking', name: 'Demo Green Cooking', city: 'Francistown' },
  { id: 'power-store', name: 'Demo Power Store', city: 'Maun' },
  { id: '15830547-85b2-4035-a710-3258ee399d73', name: 'SunTech Botswana', city: 'Gaborone', listed: true },
]

export const findProduct = (id: string | undefined) => RTO_PRODUCTS.find((p) => p.id === id)
export const findVendor = (id: string | undefined) => RTO_VENDORS.find((v) => v.id === id)

export const RTO_PRODUCTS: RtoProduct[] = [
  { id: 'lantern', category: 'Portable Solar', title: 'Solar Lantern & Phone Charger', summary: 'Two lamps and a USB charging port. No installer needed.', cashPrice: 85000, vendorId: 'solar-shop', terms: [6] },
  { id: 'home-kit', category: 'Solar Home Systems', title: 'Home Solar Kit 100W', summary: 'Panel, battery and four LED lights for a small home.', cashPrice: 320000, vendorId: 'solar-shop', terms: [6, 12], imageUrl: '/rto/home-kit-100w.svg' },
  { id: 'stove', category: 'Biogas', title: 'Household Biogas Stove', summary: 'Two-plate burner for a home biogas supply.', cashPrice: 140000, vendorId: 'green-cooking', terms: [6, 12] },
  { id: 'inverter', category: 'Backup Power', title: '1kVA Backup Inverter & Battery', summary: 'Keeps lights, router and TV on during outages.', cashPrice: 690000, vendorId: 'power-store', terms: [6, 12, 18] },
  { id: 'fridge', category: 'Solar Appliances', title: 'Solar Fridge 100L', summary: 'Fridge with its own panel and battery.', cashPrice: 850000, vendorId: 'power-store', terms: [12, 18] },
  { id: 'geyser', category: 'Water Heating', title: 'Solar Water Heater 100L', summary: 'Rooftop hot water for a family home.', cashPrice: 980000, vendorId: 'green-cooking', terms: [12, 18] },
  {
    id: 'water-pump', category: 'Solar Water Pumps', title: 'Solar Water Pump 1.5HP', brand: 'Lorentz', model: 'PS2-1500',
    summary: 'Solar-powered water pump, 1.5HP.', cashPrice: 1399900, vendorId: '15830547-85b2-4035-a710-3258ee399d73', terms: [12, 18],
    imageUrl: 'https://framerusercontent.com/images/HcxoZQYPvIbCtsG2kms75uVngsI.jpg?width=800&height=800',
    listingSlug: 'solar-water-pump-1-5hp',
  },
]

const METHODS: PaymentMethod[] = ['orange_money', 'card', 'myzaka', 'paypal']

/**
 * Builds a plan that started `monthsAgo`. `lateness[i]` describes instalment i
 * (0 = deposit): days paid after the due date, or null for never paid.
 */
function samplePlan(
  customerId: string,
  productId: string,
  months: TermMonths,
  monthsAgo: number,
  lateness: (number | null)[],
  today: IsoDate,
): Plan {
  const product = RTO_PRODUCTS.find((p) => p.id === productId)!
  const { totalPrice, deposit, monthly } = quote(product.cashPrice, months)
  // Start a few days earlier than the anniversary so the latest due date is just past.
  const shifted = new Date(`${addMonths(today, -monthsAgo)}T00:00:00Z`)
  shifted.setUTCDate(shifted.getUTCDate() - 5)
  const startDate = shifted.toISOString().slice(0, 10)

  let paid = 0
  const payments: Payment[] = []
  lateness.forEach((days, seq) => {
    if (days === null) return
    const amount = seq === 0 ? deposit : Math.min(monthly, totalPrice - paid)
    if (amount <= 0) return
    const date = new Date(`${addMonths(startDate, seq)}T00:00:00Z`)
    date.setUTCDate(date.getUTCDate() + days)
    const isoDate = date.toISOString().slice(0, 10)
    paid += amount
    payments.push({
      id: `${customerId}-${seq}`,
      amount,
      method: METHODS[(customerId.length + seq) % METHODS.length]!,
      paidOn: isoDate > today ? today : isoDate,
      reference: `DEMO-${customerId.slice(0, 4).toUpperCase()}-${seq}`,
    })
  })

  return { id: `plan-${customerId}`, customerId, productId, months, deposit, totalPrice, payments, startDate, appliedOn: startDate, status: 'active' }
}

export function seedState(today: IsoDate): RtoState {
  const customers: Customer[] = [
    { id: 'c1', name: 'Demo: Neo Kgosi', phone: '+267 70 000 001', location: 'Gaborone' },
    { id: 'c2', name: 'Demo: Lorato Molefe', phone: '+267 70 000 002', location: 'Francistown' },
    { id: 'c3', name: 'Demo: Thabo Seretse', phone: '+267 70 000 003', location: 'Maun' },
    { id: 'c4', name: 'Demo: Boitumelo Dube', phone: '+267 70 000 004', location: 'Molepolole' },
    { id: 'c5', name: 'Demo: Kagiso Phiri', phone: '+267 70 000 005', location: 'Serowe' },
  ]

  const application = quote(RTO_PRODUCTS[4]!.cashPrice, 12)

  return {
    customers,
    plans: [
      samplePlan('c1', 'home-kit', 12, 7, [0, 0, 0, 0, 0, 0, 0, 0], today),
      samplePlan('c2', 'inverter', 18, 6, [0, 0, 2, null, null, null, null], today),
      samplePlan('c3', 'lantern', 6, 8, [0, 0, 0, 0, 0, 0, 0], today),
      samplePlan('c4', 'geyser', 12, 4, [0, 0, 12, 0, null], today),
      { id: 'plan-c5', customerId: 'c5', productId: 'fridge', status: 'pending', appliedOn: today, startDate: null, months: 12, deposit: application.deposit, totalPrice: application.totalPrice, payments: [] },
    ],
  }
}

/** Gives the signed-in viewer a history with one late and one skipped month. */
export function samplePlanFor(customerId: string, today: IsoDate): Plan {
  return samplePlan(customerId, 'home-kit', 12, 4, [0, 0, 9, 0, null], today)
}
