import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useAuth } from '@/hooks/useAuth'
import { mockRtoRepository as repository } from './repository'
import type { Customer, PaymentMethod, TermMonths, Thebe } from './types'

export function useViewer(): Customer | undefined {
  const { user, profile } = useAuth()
  if (!user) return undefined
  return { id: user.id, name: profile?.full_name ?? 'You', phone: profile?.phone ?? '', location: '' }
}

/** Pass a viewer on customer screens; omit it on vendor screens. */
export function useRtoState(viewer?: Customer) {
  return useQuery({
    queryKey: ['rto', viewer?.id ?? 'vendor'],
    queryFn: () => repository.load(viewer),
    staleTime: 0,
  })
}

function useRtoMutation<T>(mutationFn: (input: T) => Promise<void>) {
  const qc = useQueryClient()
  return useMutation({ mutationFn, onSuccess: () => qc.invalidateQueries({ queryKey: ['rto'] }) })
}

export const useApply = () =>
  useRtoMutation((v: { customer: Customer; productId: string; months: TermMonths }) =>
    repository.apply(v.customer, v.productId, v.months))

export const useDecide = () =>
  useRtoMutation((v: { planId: string; decision: 'active' | 'declined' }) =>
    repository.decide(v.planId, v.decision))

export const usePay = () =>
  useRtoMutation((v: { planId: string; amount: Thebe; method: PaymentMethod }) =>
    repository.pay(v.planId, v.amount, v.method))

export const useResetDemo = () =>
  useRtoMutation((v: { viewer: Customer; withPlan: boolean }) =>
    repository.reset(v.viewer, v.withPlan))
