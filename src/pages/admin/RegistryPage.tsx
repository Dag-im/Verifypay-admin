import { useQuery } from '@tanstack/react-query'
import { RegistryTable } from '../../components/RegistryTable'
import { EmptyState } from '../../components/ui/empty-state'
import { getRegistry } from '../../lib/api'
import { AdminContent, AdminPage } from './AdminPage'

export function RegistryPage() {
  const registry = useQuery({ queryKey: ['registry'], queryFn: getRegistry })
  return (
    <AdminPage
      eyebrow="Registry"
      title="Global reference graph"
      description="Track reference reuse across tenants and flag suspicious identifiers before they spread."
    >
      <AdminContent>
        {registry.isLoading ? <EmptyState title="Loading registry" description="Fetching global reference records." /> : registry.data?.length ? <RegistryTable registry={registry.data} /> : <EmptyState title="No references in global registry" description="References are added as transactions are verified." />}
      </AdminContent>
    </AdminPage>
  )
}
