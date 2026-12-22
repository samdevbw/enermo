import { FlaskConical } from 'lucide-react'

export function DemoBanner({ children }: { children?: React.ReactNode }) {
  return (
    <div role="note" className="flex flex-col gap-3 rounded-xl border border-dashed border-primary-300 bg-primary-50 p-4 text-sm text-primary-900 sm:flex-row sm:items-center sm:justify-between">
      <p className="flex items-start gap-2">
        <FlaskConical size={16} className="mt-0.5 shrink-0" aria-hidden />
        <span><strong>Demonstration only.</strong> Sample people, payments and payment terms. No money moves and no credit is offered.</span>
      </p>
      {children}
    </div>
  )
}
