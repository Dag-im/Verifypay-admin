import { useQuery } from '@tanstack/react-query'
import { getFraudEvents } from '../../lib/api'
import { Badge } from '../../components/ui/badge'
import { EmptyState } from '../../components/ui/empty-state'
import type { FraudEvent } from '../../lib/api'
import { AdminContent, AdminPage } from './AdminPage'

function severityBadge(severity: FraudEvent['severity']) {
  const variant = severity === 'CRITICAL' || severity === 'HIGH' ? 'destructive' : severity === 'MEDIUM' ? 'warning' : 'outline'
  return <Badge variant={variant}>{severity}</Badge>
}

export function FraudPage() {
  const fraud = useQuery({ queryKey: ['fraud'], queryFn: getFraudEvents })
  return (
    <AdminPage
      eyebrow="Risk"
      title="Fraud review queue"
      description="Monitor duplicate activity, provider anomalies, and registry signals across the full platform."
    >
      <AdminContent>
        {fraud.isLoading ? (
          <EmptyState title="Loading fraud events" description="Fetching the latest risk signals." />
        ) : fraud.data?.length ? (
          <div className="overflow-hidden rounded-b-[inherit]">
            <table className="w-full text-sm">
              <tbody>
                {fraud.data.map((event) => (
                  <tr key={event.id} className="border-t border-divider">
                    <td className="px-5 py-4 align-top">{severityBadge(event.severity)}</td>
                    <td className="px-5 py-4 align-top font-medium">{event.fraudType}</td>
                    <td className="px-5 py-4 align-top text-muted-foreground">{event.description ?? 'No description'}</td>
                    <td className="px-5 py-4 align-top font-mono text-xs text-muted-foreground">{event.tenantId}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <EmptyState title="No fraud events found" description="Provider and registry risk events will appear here." />
        )}
      </AdminContent>
    </AdminPage>
  )
}
