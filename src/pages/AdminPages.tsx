import { Navigate, Route, Routes } from 'react-router-dom'
import { AdminLoginScreen } from './admin/AdminLoginScreen'
import { AdminShell } from './admin/AdminShell'
import { FraudPage } from './admin/FraudPage'
import { PlansPage } from './admin/PlansPage'
import { RegistryPage } from './admin/RegistryPage'
import { TenantPage } from './admin/TenantPage'
import { TransactionDetailPage } from './admin/TransactionDetailPage'
import { TransactionsPage } from './admin/TransactionsPage'
import { UsersPage } from './admin/UsersPage'

export { AdminLoginScreen }

export function AppPages() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/admin/tenants" replace />} />
      <Route path="/admin" element={<Navigate to="/admin/tenants" replace />} />
      <Route
        path="/admin/*"
        element={
          <AdminShell>
            <Routes>
              <Route path="tenants" element={<TenantPage />} />
              <Route path="transactions" element={<TransactionsPage />} />
              <Route path="transactions/:id" element={<TransactionDetailPage />} />
              <Route path="plans" element={<PlansPage />} />
              <Route path="fraud" element={<FraudPage />} />
              <Route path="registry" element={<RegistryPage />} />
              <Route path="users" element={<UsersPage />} />
              <Route path="*" element={<Navigate to="/admin/tenants" replace />} />
            </Routes>
          </AdminShell>
        }
      />
      <Route path="*" element={<Navigate to="/admin/tenants" replace />} />
    </Routes>
  )
}
