'use client'

import type { ReactNode } from 'react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { cn } from '@/lib/utils'

interface ResultDialogProps {
  open: boolean
  onClose: () => void
  tone: 'success' | 'error'
  icon: ReactNode
  title: string
  description: string
  closeLabel: string
  children?: ReactNode
}

/**
 * The outcome of a form submission, in a modal dialog (focus moves into it and returns afterwards).
 * It stays until the visitor closes it: no timer (WCAG 2.2.1), so nobody misses it.
 */
export function ResultDialog({ open, onClose, tone, icon, title, description, closeLabel, children }: ResultDialogProps) {
  return (
    <Dialog open={open} onOpenChange={(next) => !next && onClose()}>
      <DialogContent showCloseButton={false} className="sm:max-w-sm">
        <DialogHeader className="items-center text-center sm:text-center">
          <span
            aria-hidden="true"
            className={cn(
              'mb-2 flex size-14 items-center justify-center rounded-full [&_svg]:size-7',
              tone === 'success' ? 'bg-success-soft text-success' : 'bg-destructive-soft text-destructive',
            )}
          >
            {icon}
          </span>
          <DialogTitle className="text-xl">{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        {children}
        <DialogFooter className="sm:justify-center">
          <Button onClick={onClose} className="w-full sm:w-auto sm:min-w-32">
            {closeLabel}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
