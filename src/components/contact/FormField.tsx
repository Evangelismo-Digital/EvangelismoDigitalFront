import type { ReactNode } from 'react'
import { Label } from '@/components/ui/label'

interface FormFieldProps {
  id: string
  label: string
  icon?: ReactNode
  /** Help text always read with the field (aria-describedby), above the error line. */
  hint?: ReactNode
  hintId?: string
  error?: string
  errorId: string
  children: ReactNode
}

/**
 * A labelled input with an optional leading icon, hint and an error line that is always reserved, so the
 * layout does not jump when a message appears; the message is announced (role="alert") when it does.
 */
export function FormField({ id, label, icon, hint, hintId, error, errorId, children }: FormFieldProps) {
  return (
    <div className="flex flex-col gap-1.5">
      <Label htmlFor={id} className="text-sm font-semibold text-foreground">
        {label}
      </Label>
      <div className="relative">
        {icon && (
          <span className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-muted-foreground [&_svg]:size-4" aria-hidden="true">
            {icon}
          </span>
        )}
        {children}
      </div>
      {hint && (
        <p id={hintId} className="text-xs leading-relaxed text-muted-foreground">
          {hint}
        </p>
      )}
      <p id={errorId} role={error ? 'alert' : undefined} className="min-h-5 text-sm font-medium text-destructive">
        {error ?? ' '}
      </p>
    </div>
  )
}
