import { AlertCircle, CheckCircle2, Info, TriangleAlert } from 'lucide-react'
import { cn } from '../../lib/utils'

const variants = {
  info: {
    className: 'border-accent/20 bg-accent/10 text-accent',
    Icon: Info,
  },
  success: {
    className: 'border-success/20 bg-success/10 text-success',
    Icon: CheckCircle2,
  },
  warning: {
    className: 'border-warning/25 bg-warning/15 text-warning-foreground',
    Icon: TriangleAlert,
  },
  destructive: {
    className: 'border-destructive/25 bg-destructive/10 text-destructive',
    Icon: AlertCircle,
  },
}

export function Alert({
  children,
  className,
  variant = 'info',
}: {
  children: React.ReactNode
  className?: string
  variant?: keyof typeof variants
}) {
  const { Icon, className: variantClassName } = variants[variant]
  return (
    <div
      className={cn(
        'flex items-start gap-3 rounded-lg border px-3 py-2.5 text-sm',
        variantClassName,
        className,
      )}
      role={variant === 'destructive' ? 'alert' : 'status'}
    >
      <Icon className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
      <div>{children}</div>
    </div>
  )
}
