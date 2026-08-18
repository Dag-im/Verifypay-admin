import type { ReactNode } from 'react'
import { cn } from '../../lib/utils'

export function AdminPage({
  eyebrow,
  title,
  description,
  actions,
  children,
  className,
}: {
  eyebrow: string
  title: string
  description: string
  actions?: ReactNode
  children: ReactNode
  className?: string
}) {
  return (
    <div className={cn('space-y-6', className)}>
      <section className="admin-page-band overflow-hidden rounded-2xl p-5 sm:p-6">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-3xl">
            <p className="text-[11px] font-bold uppercase tracking-[0.08em] text-primary">{eyebrow}</p>
            <h2 className="mt-2 text-2xl font-black tracking-normal text-foreground sm:text-3xl">{title}</h2>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">{description}</p>
          </div>
          {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
        </div>
      </section>
      {children}
    </div>
  )
}

export function AdminContent({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <section className={cn('admin-content-surface overflow-hidden rounded-2xl', className)}>
      {children}
    </section>
  )
}
