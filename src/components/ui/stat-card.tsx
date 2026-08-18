import { cn } from '../../lib/utils'

export function StatCard({
  label,
  value,
  icon,
  tone = 'default',
  caption,
}: {
  label: string
  value: number | string
  icon: React.ReactNode
  tone?: 'default' | 'success' | 'warning' | 'destructive' | 'accent'
  caption?: string
}) {
  const tones = {
    default: 'text-primary bg-primary/10 border-primary/15',
    success: 'text-success bg-success/10 border-success/15',
    warning: 'text-warning-foreground bg-warning/15 border-warning/20',
    destructive: 'text-destructive bg-destructive/10 border-destructive/15',
    accent: 'text-accent bg-accent/10 border-accent/15',
  }
  return (
    <div className="rounded-xl border border-border/70 bg-surface/82 p-4 shadow-[0_14px_36px_hsl(var(--foreground)/0.05)] backdrop-blur-xl transition-transform duration-150 hover:-translate-y-0.5 hover:border-primary/25">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.08em] text-muted-foreground">{label}</p>
          <p className="mt-2 text-3xl font-black tracking-normal text-foreground">{value}</p>
          {caption && <p className="mt-1 text-caption">{caption}</p>}
        </div>
        <span className={cn('flex h-10 w-10 items-center justify-center rounded-2xl border', tones[tone])}>
          {icon}
        </span>
      </div>
    </div>
  )
}
