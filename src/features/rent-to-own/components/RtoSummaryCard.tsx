import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { Card } from '@/components/ui'

export function RtoSummaryCard() {
  return (
    <Card className="transition-colors hover:border-primary-200">
      <Link to="/rent-to-own" className="flex items-center justify-between gap-3">
        <div>
          <h2 className="font-semibold text-gray-900">Rent-to-Own</h2>
          <p className="text-sm text-gray-500">Pay monthly for home energy items and track your payments (demo).</p>
        </div>
        <ArrowRight size={18} className="shrink-0 text-gray-400" />
      </Link>
    </Card>
  )
}
