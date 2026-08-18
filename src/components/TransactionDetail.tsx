import { useQuery } from '@tanstack/react-query';
import {
  ArrowLeft,
  Calendar,
  FileText,
  ShieldAlert,
  UserRound,
} from 'lucide-react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { getAdminTransaction } from '../lib/api';
import { formatDate, formatMoney } from '../lib/utils';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { EmptyState } from './ui/empty-state';
import { Panel, PanelContent, PanelHeader, PanelTitle } from './ui/panel';

function statusBadge(status: string) {
  if (status === 'VERIFIED' || status === 'LOW_RISK')
    return <Badge variant="success">{status}</Badge>;
  if (status === 'REJECTED')
    return <Badge variant="destructive">{status}</Badge>;
  if (status === 'REVIEW') return <Badge variant="warning">{status}</Badge>;
  return <Badge variant="outline">{status}</Badge>;
}

export function TransactionDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const transaction = useQuery({
    queryKey: ['admin-transaction', id],
    queryFn: () => getAdminTransaction(id ?? ''),
    enabled: Boolean(id),
  });

  function goBack() {
    const query = searchParams.toString();
    navigate(`/admin/transactions${query ? `?${query}` : ''}`);
  }

  if (transaction.isLoading)
    return (
      <EmptyState
        title="Loading transaction"
        description="Fetching the transaction investigation details."
      />
    );
  if (transaction.isError || !transaction.data)
    return (
      <EmptyState
        title="Transaction unavailable"
        description="The transaction may have been removed or you may not have access to it."
        action={<Button onClick={goBack}>Back to history</Button>}
      />
    );

  const data = transaction.data;
  const row = data.transaction;
  return (
    <div className="space-y-6">
      <Button
        variant="ghost"
        size="sm"
        onClick={goBack}
        className="px-0 hover:bg-transparent"
      >
        <ArrowLeft size={16} />
        Back to transaction history
      </Button>

      <Panel>
        <PanelHeader>
          <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
            <div className="space-y-2">
              <div className="inline-flex items-center rounded-lg border border-primary/20 bg-primary/10 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.06em] text-primary">
                Transaction investigation
              </div>
              <h2 className="break-all font-mono text-xl font-semibold text-foreground sm:text-2xl">
                {row.referenceNumber}
              </h2>
              <p className="text-xs text-muted-foreground">ID {row.id}</p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {statusBadge(row.verificationStatus)}
              {row.riskScore !== null && row.riskScore !== undefined && (
                <Badge
                  variant={
                    row.riskScore >= 70
                      ? 'destructive'
                      : row.riskScore >= 40
                        ? 'warning'
                        : 'success'
                  }
                >
                  Risk {row.riskScore}
                </Badge>
              )}
            </div>
          </div>
        </PanelHeader>
        <PanelContent>
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <Metric
              label="Amount"
              value={row.amount ? formatMoney(row.amount) : 'Not available'}
            />
            <Metric
              label="Bank/provider"
              value={row.bankName ?? 'Not available'}
            />
            <Metric
              label="Transaction date"
              value={formatDate(row.transactionDate)}
              icon={<Calendar size={15} />}
            />
            <Metric
              label="Created"
              value={formatDate(row.createdAt)}
              icon={<Calendar size={15} />}
            />
          </div>
        </PanelContent>
      </Panel>

      <div className="grid gap-6 xl:grid-cols-3">
        <Panel className="xl:col-span-2">
          <PanelHeader>
            <PanelTitle>Transaction context</PanelTitle>
          </PanelHeader>
          <PanelContent>
            <div className="grid gap-3 sm:grid-cols-2">
              <InfoGroup title="Tenant">
                <p className="font-medium">
                  {data.tenant?.name ?? 'Unknown tenant'}
                </p>
                <p className="text-sm text-muted-foreground">
                  {data.tenant?.phone ?? 'No phone recorded'}
                </p>
              </InfoGroup>
              <InfoGroup title="Branch">
                <p className="font-medium">
                  {data.branch?.name ?? 'No branch recorded'}
                </p>
                <p className="text-sm text-muted-foreground">
                  {data.branch?.address ?? 'No address recorded'}
                </p>
              </InfoGroup>
              <InfoGroup title="Scanned by" icon={<UserRound size={15} />}>
                <p className="font-medium">
                  {data.scanner
                    ? `${data.scanner.firstName} ${data.scanner.lastName}`
                    : 'Unknown employee'}
                </p>
                <p className="text-sm text-muted-foreground">
                  {data.scanner?.phone ?? 'No contact recorded'}
                </p>
              </InfoGroup>
              <InfoGroup title="Reviewed by" icon={<UserRound size={15} />}>
                <p className="font-medium">
                  {data.reviewer
                    ? `${data.reviewer.firstName} ${data.reviewer.lastName}`
                    : 'Not reviewed'}
                </p>
                <p className="text-sm text-muted-foreground">
                  {row.reviewedAt
                    ? formatDate(row.reviewedAt)
                    : (row.reviewNote ?? 'No review note')}
                </p>
              </InfoGroup>
              <InfoGroup title="Sender">
                <p className="font-medium">
                  {row.senderName ?? 'Not available'}
                </p>
              </InfoGroup>
              <InfoGroup title="Receiver">
                <p className="font-medium">
                  {row.receiverName ?? 'Not available'}
                </p>
              </InfoGroup>
            </div>
          </PanelContent>
        </Panel>

        <Panel>
          <PanelHeader>
            <PanelTitle>Verification findings</PanelTitle>
          </PanelHeader>
          <PanelContent className="space-y-4">
            <div className="flex items-center gap-2 rounded-2xl bg-warning/10 px-3 py-2">
              <ShieldAlert size={17} className="text-warning-foreground" />
              <span className="text-sm font-medium">Fraud signals</span>
              <span className="ml-auto text-sm text-muted-foreground">
                {row.fraudFlags.length}
              </span>
            </div>
            {row.fraudFlags.length ? (
              <div className="flex flex-wrap gap-2">
                {row.fraudFlags.map((flag) => (
                  <Badge key={flag} variant="warning">
                    {flag}
                  </Badge>
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">
                No fraud flags recorded.
              </p>
            )}
            {row.reviewNote && (
              <div className="rounded-xl border border-border/70 bg-primary/5 p-3">
                <p className="text-xs font-semibold uppercase tracking-[0.06em] text-muted-foreground">
                  Review note
                </p>
                <p className="mt-1 text-sm">{row.reviewNote}</p>
              </div>
            )}
          </PanelContent>
        </Panel>
      </div>

      {row.receiptImageUrl && (
        <Panel>
          <PanelHeader>
            <PanelTitle>Receipt image</PanelTitle>
          </PanelHeader>
          <PanelContent>
            <img
              src={row.receiptImageUrl}
              alt={`Receipt for ${row.referenceNumber}`}
              className="max-h-140 w-full rounded-xl border border-border/70 object-contain"
            />
          </PanelContent>
        </Panel>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        <Panel>
          <PanelHeader>
            <PanelTitle>OCR fields</PanelTitle>
          </PanelHeader>
          <PanelContent>
            {data.fields.length ? (
              <div className="divide-y divide-divider">
                {data.fields.map((field) => (
                  <div
                    key={field.id}
                    className="flex items-center justify-between gap-4 py-3 text-sm"
                  >
                    <span className="text-muted-foreground">
                      {field.fieldName}
                    </span>
                    <span className="text-right font-medium">
                      {field.extractedValue}
                      <span className="ml-2 text-xs text-muted-foreground">
                        {Math.round(Number(field.confidenceScore) * 100)}%
                      </span>
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">
                No OCR fields recorded.
              </p>
            )}
          </PanelContent>
        </Panel>
        <Panel>
          <PanelHeader>
            <PanelTitle>Fraud events</PanelTitle>
          </PanelHeader>
          <PanelContent>
            {data.fraudEvents.length ? (
              <div className="space-y-3">
                {data.fraudEvents.map((event) => (
                  <div
                    key={event.id}
                    className="rounded-xl border border-border/70 bg-surface-variant/50 p-3"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <span className="font-medium">{event.fraudType}</span>
                      <Badge
                        variant={
                          event.severity === 'HIGH' ||
                          event.severity === 'CRITICAL'
                            ? 'destructive'
                            : 'warning'
                        }
                      >
                        {event.severity}
                      </Badge>
                    </div>
                    <p className="mt-1 text-sm text-muted-foreground">
                      {event.description ?? 'No description'}
                    </p>
                    <p className="mt-2 text-xs text-muted-foreground">
                      {formatDate(event.createdAt)}
                    </p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">
                No fraud events recorded.
              </p>
            )}
          </PanelContent>
        </Panel>
      </div>

      <Panel>
        <PanelHeader>
          <PanelTitle>Audit timeline</PanelTitle>
        </PanelHeader>
        <PanelContent>
          {data.auditLogs.length ? (
            <div className="space-y-4">
              {data.auditLogs.map((log) => (
                <div key={log.id} className="flex gap-3">
                  <div className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                    <FileText size={14} />
                  </div>
                  <div>
                    <p className="font-medium">{log.action}</p>
                    <p className="text-sm text-muted-foreground">
                      {formatDate(log.createdAt)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">
              No audit events recorded.
            </p>
          )}
        </PanelContent>
      </Panel>
    </div>
  );
}

function Metric({
  label,
  value,
  icon,
}: {
  label: string;
  value: string;
  icon?: React.ReactNode;
}) {
  return (
    <div>
      <p className="flex items-center gap-1 text-caption">
        {icon}
        {label}
      </p>
      <p className="mt-1 font-semibold">{value}</p>
    </div>
  );
}

function InfoGroup({
  title,
  children,
  icon,
}: {
  title: string;
  children: React.ReactNode;
  icon?: React.ReactNode;
}) {
  return (
    <div>
      <p className="flex items-center gap-1 text-caption">
        {icon}
        {title}
      </p>
      <div className="mt-1">{children}</div>
    </div>
  );
}
