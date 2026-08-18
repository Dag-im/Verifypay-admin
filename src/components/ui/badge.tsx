import { cn } from '../../lib/utils'

const variants = {
  default: 'border-border bg-secondary text-secondary-foreground',
  success: 'border-success/25 bg-success/10 text-success',
  warning: 'border-warning/25 bg-warning/15 text-warning-foreground',
  destructive: 'border-destructive/25 bg-destructive/10 text-destructive',
  accent: 'border-accent/25 bg-accent/10 text-accent',
  outline: 'border-border bg-background text-foreground',
}

type BadgeProps = {
  children: React.ReactNode
  variant?: keyof typeof variants
  className?: string
}

export function Badge({ children, variant = 'default', className }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-lg border px-2.5 py-1 text-[11px] font-bold uppercase tracking-[0.06em]',
        variants[variant],
        className,
      )}
    >
      {children}
    </span>
  )
}
