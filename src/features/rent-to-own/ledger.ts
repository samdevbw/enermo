// Pure functions only. Schedules and arrears are DERIVED from the plan and its
// payments, never stored, so they cannot drift out of sync.
import type { IsoDate, Plan, TermMonths, Thebe } from './types'

export type InstalmentState = 'paid' | 'paid_late' | 'missed' | 'due' | 'upcoming'

export interface Instalment {
  /** 0 is the deposit. */
  seq: number
  dueDate: IsoDate
  amount: Thebe
  paid: Thebe
  paidOn: IsoDate | null
  state: InstalmentState
}

export interface PlanSummary {
  schedule: Instalment[]
  totalPaid: Thebe
  balance: Thebe
  arrears: Thebe
  missedCount: number
  paidCount: number
  next: Instalment | null
  completed: boolean
}

// Sample pricing for the demo. Real rates need your vendors and a lawyer.
const MARKUP_PERCENT: Record<TermMonths, number> = { 6: 8, 12: 15, 18: 22 }
const DEPOSIT_PERCENT = 10

export function quote(cashPrice: Thebe, months: TermMonths) {
  const totalPrice = Math.round((cashPrice * (100 + MARKUP_PERCENT[months])) / 10000) * 100
  const deposit = Math.ceil((totalPrice * DEPOSIT_PERCENT) / 10000) * 100
  const monthly = Math.ceil((totalPrice - deposit) / months / 100) * 100
  return { totalPrice, deposit, monthly, extraOverCash: totalPrice - cashPrice }
}

/** Adds calendar months, clamping to month end (31 Jan + 1 month = 28/29 Feb). */
export function addMonths(date: IsoDate, months: number): IsoDate {
  const [y = 0, m = 1, d = 1] = date.split('-').map(Number)
  const lastDay = new Date(Date.UTC(y, m - 1 + months + 1, 0)).getUTCDate()
  return new Date(Date.UTC(y, m - 1 + months, Math.min(d, lastDay))).toISOString().slice(0, 10)
}

export function todayInGaborone(now: Date = new Date()): IsoDate {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Gaborone' }).format(now)
}

export function summarise(plan: Plan, today: IsoDate): PlanSummary {
  const totalPaid = plan.payments.reduce((sum, p) => sum + p.amount, 0)
  const balance = Math.max(0, plan.totalPrice - totalPaid)
  const schedule: Instalment[] = []

  if (plan.status === 'active' && plan.startDate) {
    const monthly = Math.ceil((plan.totalPrice - plan.deposit) / plan.months / 100) * 100
    const payments = [...plan.payments].sort((a, b) => a.paidOn.localeCompare(b.paidOn))
    let dueSoFar = 0
    let paidSoFar = 0
    let cursor = 0

    for (let seq = 0; seq <= plan.months; seq++) {
      // The final instalment absorbs rounding so the schedule sums exactly.
      const amount =
        seq === 0 ? plan.deposit : Math.min(monthly, plan.totalPrice - dueSoFar)
      const before = dueSoFar
      dueSoFar += amount

      // Money settles the oldest instalment first. Walk payments until this one is covered.
      let paidOn: IsoDate | null = null
      while (paidSoFar < dueSoFar && cursor < payments.length) {
        paidSoFar += payments[cursor]!.amount
        cursor++
      }
      if (paidSoFar >= dueSoFar) paidOn = payments[cursor - 1]?.paidOn ?? null

      const paid = Math.max(0, Math.min(amount, totalPaid - before))
      const dueDate = addMonths(plan.startDate, seq)
      let state: InstalmentState = 'upcoming'
      if (paid >= amount) state = paidOn && paidOn > dueDate ? 'paid_late' : 'paid'
      else if (dueDate < today) state = 'missed'

      schedule.push({ seq, dueDate, amount, paid, paidOn: paid >= amount ? paidOn : null, state })
    }
  }

  const next = schedule.find((i) => i.paid < i.amount && i.state !== 'missed') ?? null
  if (next) next.state = 'due'
  const missed = schedule.filter((i) => i.state === 'missed')

  return {
    schedule,
    totalPaid,
    balance,
    arrears: missed.reduce((sum, i) => sum + i.amount - i.paid, 0),
    missedCount: missed.length,
    paidCount: schedule.filter((i) => i.paid >= i.amount).length,
    next,
    completed: plan.status === 'active' && balance === 0,
  }
}

/** The one-product rule: an application or an unpaid plan blocks a new one. */
export function isOpen(plan: Plan): boolean {
  if (plan.status === 'pending') return true
  if (plan.status === 'declined') return false
  return plan.payments.reduce((sum, p) => sum + p.amount, 0) < plan.totalPrice
}
