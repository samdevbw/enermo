// The UI depends on this interface, not on where the data lives. Going live
// means writing a Supabase implementation of RtoRepository; pages stay as they are.
import { isOpen, quote, summarise, todayInGaborone } from './ledger'
import { RTO_PRODUCTS, samplePlanFor, seedState } from './mockData'
import type { Customer, PaymentMethod, Plan, RtoState, TermMonths, Thebe } from './types'

export interface RtoRepository {
  load(viewer?: Customer): Promise<RtoState>
  apply(customer: Customer, productId: string, months: TermMonths): Promise<void>
  decide(planId: string, decision: 'active' | 'declined'): Promise<void>
  pay(planId: string, amount: Thebe, method: PaymentMethod): Promise<void>
  /** Demo control: restore the sample data, with or without a plan for the viewer. */
  reset(viewer: Customer, withPlan: boolean): Promise<void>
}

const STORAGE_KEY = 'enermo.rto-demo.v1'

interface StoredState extends RtoState {
  /** Viewers already seeded, so "no plan" stays that way after a reload. */
  seeded: string[]
}

let memory: StoredState | null = null

function read(): StoredState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (raw) return JSON.parse(raw) as StoredState
  } catch {
    // Storage blocked or corrupt: fall back to memory.
  }
  return memory ?? { ...seedState(todayInGaborone()), seeded: [] }
}

function write(state: StoredState) {
  memory = state
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  } catch {
    // Memory copy still works for this tab.
  }
}

function upsertCustomer(state: StoredState, customer: Customer) {
  if (!state.customers.some((c) => c.id === customer.id)) state.customers.push(customer)
}

function findPlan(state: StoredState, planId: string): Plan {
  const plan = state.plans.find((p) => p.id === planId)
  if (!plan) throw new Error('Plan not found')
  return plan
}

export const mockRtoRepository: RtoRepository = {
  async load(viewer) {
    const state = read()
    if (viewer && !state.seeded.includes(viewer.id)) {
      upsertCustomer(state, viewer)
      state.plans.push(samplePlanFor(viewer.id, todayInGaborone()))
      state.seeded.push(viewer.id)
    }
    write(state)
    return state
  },

  async apply(customer, productId, months) {
    const state = read()
    const product = RTO_PRODUCTS.find((p) => p.id === productId)
    if (!product || !product.terms.includes(months)) throw new Error('That plan is not available')
    if (state.plans.some((p) => p.customerId === customer.id && isOpen(p))) {
      throw new Error('Finish paying your current item before applying for another')
    }
    upsertCustomer(state, customer)
    const { deposit, totalPrice } = quote(product.cashPrice, months)
    state.plans.push({
      id: crypto.randomUUID(), customerId: customer.id, productId, months, deposit, totalPrice,
      status: 'pending', appliedOn: todayInGaborone(), startDate: null, payments: [],
    })
    write(state)
  },

  async decide(planId, decision) {
    const state = read()
    const plan = findPlan(state, planId)
    if (plan.status !== 'pending') throw new Error('This application was already decided')
    plan.status = decision
    if (decision === 'active') plan.startDate = todayInGaborone()
    write(state)
  },

  async pay(planId, amount, method) {
    const state = read()
    const plan = findPlan(state, planId)
    const today = todayInGaborone()
    const { balance } = summarise(plan, today)
    if (plan.status !== 'active') throw new Error('This plan is not active')
    if (!Number.isInteger(amount) || amount <= 0 || amount > balance) throw new Error('Invalid amount')
    const id = crypto.randomUUID()
    plan.payments.push({ id, amount, method, paidOn: today, reference: `DEMO-${id.slice(0, 8).toUpperCase()}` })
    write(state)
  },

  async reset(viewer, withPlan) {
    const today = todayInGaborone()
    const state: StoredState = { ...seedState(today), seeded: [viewer.id] }
    upsertCustomer(state, viewer)
    if (withPlan) state.plans.push(samplePlanFor(viewer.id, today))
    write(state)
  },
}
