import type { IsoDate, PaymentMethod, Thebe } from './types'

const money = new Intl.NumberFormat('en-BW', { minimumFractionDigits: 2, maximumFractionDigits: 2 })

export const formatMoney = (thebe: Thebe) => `P ${money.format(thebe / 100)}`

export const formatDate = (date: IsoDate) =>
  new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' })
    .format(new Date(`${date}T00:00:00Z`))

export const PAYMENT_METHODS: Record<PaymentMethod, string> = {
  orange_money: 'Orange Money',
  myzaka: 'MyZaka',
  card: 'Bank card',
  paypal: 'PayPal',
}
