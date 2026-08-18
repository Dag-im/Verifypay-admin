import { useLocation, useNavigate } from 'react-router-dom'
import { TransactionHistory } from '../../components/TransactionHistory'
import { AdminPage } from './AdminPage'

export function TransactionsPage() {
  const navigate = useNavigate()
  const location = useLocation()
  return (
    <AdminPage
      eyebrow="Transactions"
      title="Transaction intelligence"
      description="Filter, compare, and investigate verification activity across tenants, branches, employees, and providers."
    >
      <TransactionHistory onOpenTransaction={(id) => navigate(`/admin/transactions/${id}${location.search}`)} />
    </AdminPage>
  )
}
