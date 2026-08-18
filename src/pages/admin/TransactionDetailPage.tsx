import { useSearchParams, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { Button } from '../../components/ui/button'
import { TransactionDetail } from '../../components/TransactionDetail'

export function TransactionDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()

  const goBack = () => {
    const query = searchParams.toString()
    navigate(`/admin/transactions${query ? `?${query}` : ''}`)
  }

  return (
    <div className="space-y-4">
      <Button variant="ghost" size="sm" onClick={goBack} className="px-0 hover:bg-transparent">
        <ArrowLeft size={16} />
        Back to transaction history
      </Button>
      <TransactionDetail key={id} />
    </div>
  )
}
