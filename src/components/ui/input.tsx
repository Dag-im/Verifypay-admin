import * as React from 'react'
import { cn } from '../../lib/utils'

export function Input({
  className,
  type,
  ...props
}: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      type={type}
      className={cn(
        'h-10 w-full rounded-lg border border-input/80 bg-surface/75 px-3 text-sm text-foreground shadow-sm outline-none transition-colors placeholder:text-muted-foreground focus:border-ring/60 focus:bg-surface focus:ring-2 focus:ring-ring/15 disabled:cursor-not-allowed disabled:bg-disabled disabled:opacity-70',
        className,
      )}
      {...props}
    />
  )
}
