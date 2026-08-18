import { cn } from '../../lib/utils'

type PanelProps = {
  children: React.ReactNode
  className?: string
}

export function Panel({ children, className }: PanelProps) {
  return (
    <section className={cn('overflow-hidden rounded-xl border border-border/70 bg-surface/82 shadow-[0_18px_50px_hsl(var(--foreground)/0.06)] backdrop-blur-xl', className)}>
      {children}
    </section>
  )
}

export function PanelHeader({ children, className }: PanelProps) {
  return (
    <div className={cn('border-b border-divider/80 bg-surface-variant/35 px-4 py-4 sm:px-5', className)}>
      {children}
    </div>
  )
}

export function PanelTitle({ children, className }: PanelProps) {
  return <h2 className={cn('text-title text-foreground', className)}>{children}</h2>
}

export function PanelContent({ children, className }: PanelProps) {
  return <div className={cn('p-4 sm:p-5', className)}>{children}</div>
}
