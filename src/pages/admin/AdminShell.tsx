import { useQuery, useQueryClient } from '@tanstack/react-query';
import {
  AlertTriangle,
  Bell,
  Building2,
  CheckCircle2,
  ChevronDown,
  LogOut,
  RefreshCcw,
  Search,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { NavLink, useLocation } from 'react-router-dom';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { StatCard } from '../../components/ui/stat-card';
import { getStats } from '../../lib/api';
import { useAuth } from '../../lib/use-auth';
import { cn } from '../../lib/utils';
import {
  NAV_ITEMS,
  SECTION_META,
  getSectionFromPath,
  type Section,
} from './constants';

export function AdminShell({ children }: { children: React.ReactNode }) {
  const { signOut } = useAuth();
  const queryClient = useQueryClient();
  const location = useLocation();
  const section: Section = getSectionFromPath(location.pathname);
  const stats = useQuery({ queryKey: ['stats'], queryFn: getStats });
  const activeRate = stats.data?.tenants
    ? `${Math.round((stats.data.activeTenants / stats.data.tenants) * 100)}%`
    : '0%';
  const meta = SECTION_META[section];

  return (
    <main className="admin-gradient-shell min-h-screen">
      <aside className="fixed inset-y-0 left-0 hidden w-80 overflow-y-auto border-r border-divider/70 bg-surface-variant/70 px-6 py-6 backdrop-blur-xl lg:block">
        <div className="mb-8 flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-[18px] bg-linear-to-br from-primary to-accent text-primary-foreground shadow-sm">
            <ShieldCheck size={20} />
          </div>
          <div className="space-y-0.5">
            <div className="text-title">VerifyPay</div>
            <div className="text-caption">Platform admin</div>
          </div>
        </div>

        <div className="mb-6 rounded-2xl border border-border/70 bg-surface/74 p-4 shadow-sm backdrop-blur-xl">
          <p className="text-[11px] font-bold uppercase tracking-[0.08em] text-muted-foreground">
            Workspace
          </p>
          <button
            type="button"
            className="mt-3 flex w-full items-center justify-between rounded-xl border border-border/70 bg-background/70 px-4 py-3 text-left transition-colors hover:border-primary/30"
          >
            <div>
              <p className="text-sm font-semibold text-foreground">
                VerifyPay Global
              </p>
              <p className="text-xs text-muted-foreground">
                Platform operations
              </p>
            </div>
            <ChevronDown size={16} className="text-muted-foreground" />
          </button>
        </div>

        <nav className="space-y-1">
          {NAV_ITEMS.map(({ key, icon: Icon, label, to }) => (
            <NavLink
              key={key}
              to={to}
              className={({ isActive }) =>
                cn(
                  'flex w-full items-center gap-3 rounded-[18px] px-4 py-3.5 text-left text-sm transition-colors',
                  isActive
                    ? 'bg-primary/10 font-semibold text-primary shadow-sm'
                    : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                )
              }
            >
              <Icon size={17} />
              {label}
            </NavLink>
          ))}
        </nav>
      </aside>

      <div className="lg:pl-80">
        <header className="sticky top-0 z-20 border-b border-divider/70 bg-background/80 backdrop-blur-xl">
          <div className="mx-auto max-w-[1600px] px-4 py-4 sm:px-6 lg:px-8">
            <div className="admin-content-surface flex flex-col gap-4 rounded-2xl p-4 xl:flex-row xl:items-center xl:justify-between">
              <div className="space-y-1">
                <p className="text-caption">Platform operations</p>
                <h1 className="text-h3">{meta.title}</h1>
                <p className="text-subtitle">{meta.description}</p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <div className="relative min-w-55 flex-1 xl:min-w-75 xl:flex-none">
                  <Search
                    size={15}
                    className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
                  />
                  <Input
                    className="h-11 rounded-lg border-border/80 bg-background/80 pl-9"
                    placeholder="Search across admin..."
                    aria-label="Search across admin"
                  />
                </div>
                <Button
                  variant="outline"
                  size="icon"
                  aria-label="Notifications"
                >
                  <Bell size={16} />
                </Button>
                <Button
                  variant="outline"
                  size="icon"
                  aria-label="Refresh dashboard"
                  onClick={() => queryClient.invalidateQueries()}
                >
                  <RefreshCcw size={16} />
                </Button>
                <Button variant="ghost" onClick={signOut}>
                  <LogOut size={16} />
                  Sign out
                </Button>
              </div>
            </div>

            <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
              <StatCard
                label="Total tenants"
                value={stats.data?.tenants ?? 'Loading'}
                icon={<Building2 size={18} />}
                caption="Registered businesses"
              />
              <StatCard
                label="Active tenants"
                value={stats.data?.activeTenants ?? 'Loading'}
                icon={<CheckCircle2 size={18} />}
                tone="success"
              />
              <StatCard
                label="Active rate"
                value={activeRate}
                icon={<ShieldCheck size={18} />}
                tone="accent"
              />
              <StatCard
                label="Fraud events"
                value={stats.data?.fraudEvents ?? 'Loading'}
                icon={<AlertTriangle size={18} />}
                tone="destructive"
              />
              <StatCard
                label="Admin users"
                value={stats.data?.platformAdmins ?? 'Loading'}
                icon={<Users size={18} />}
              />
            </div>

            <nav
              className="mt-4 flex gap-2 overflow-x-auto pb-1 lg:hidden"
              aria-label="Sections"
            >
              {NAV_ITEMS.map(({ key, label, to }) => (
                <NavLink
                  key={key}
                  to={to}
                  className={({ isActive }) =>
                    cn(
                      'inline-flex items-center rounded-full border px-4 py-2 text-sm font-medium transition-colors',
                      isActive
                        ? 'border-primary bg-primary text-primary-foreground shadow-sm'
                        : 'border-border bg-surface text-muted-foreground'
                    )
                  }
                >
                  {label}
                </NavLink>
              ))}
            </nav>
          </div>
        </header>

        <section className="mx-auto max-w-[1600px] px-4 py-6 sm:px-6 lg:px-8 xl:py-8">
          {children}
        </section>
      </div>
    </main>
  );
}
