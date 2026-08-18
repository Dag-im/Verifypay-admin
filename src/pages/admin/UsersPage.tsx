import { useQuery } from '@tanstack/react-query'
import { AdminUsersTable } from '../../components/AdminUsersTable'
import { EmptyState } from '../../components/ui/empty-state'
import { getAdminUsers } from '../../lib/api'
import { AdminContent, AdminPage } from './AdminPage'

export function UsersPage() {
  const adminUsers = useQuery({ queryKey: ['adminUsers'], queryFn: getAdminUsers })
  return (
    <AdminPage
      eyebrow="Access"
      title="Platform admin access"
      description="Manage the operators who can configure platform-wide tenants, subscriptions, fraud rules, and registry controls."
    >
      <AdminContent>
        {adminUsers.isLoading ? <EmptyState title="Loading admin users" description="Fetching platform administrator accounts." /> : adminUsers.data ? <AdminUsersTable users={adminUsers.data} /> : <EmptyState title="No admin users found" description="Create platform admin accounts from this section." />}
      </AdminContent>
    </AdminPage>
  )
}
