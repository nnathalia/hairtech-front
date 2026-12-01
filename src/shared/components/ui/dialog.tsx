"use client"

import * as React from "react"
import { Dialog as DialogPrimitive } from "@base-ui/react/dialog"
import { X } from "lucide-react"

import { cn } from "@/shared/utils/cn"

/**
 * Modal de formulário (cadastros). Cabeçalho, corpo rolável e rodapé com
 * ações. Para confirmações curtas, use `AlertDialog`.
 *
 *   <Dialog open={open} onOpenChange={setOpen}>
 *     <DialogContent>
 *       <DialogHeader>
 *         <DialogTitle>Novo usuário</DialogTitle>
 *         <DialogDescription>Cadastro de usuário no sistema.</DialogDescription>
 *       </DialogHeader>
 *       …
 *     </DialogContent>
 *   </Dialog>
 */
const Dialog = DialogPrimitive.Root
const DialogClose = DialogPrimitive.Close

function DialogContent({ className, children, ...props }: DialogPrimitive.Popup.Props) {
  return (
    <DialogPrimitive.Portal>
      <DialogPrimitive.Backdrop
        data-slot="dialog-backdrop"
        className="fixed inset-0 z-50 min-h-dvh bg-scrim/50 backdrop-blur-[1px] transition-opacity duration-150 data-ending-style:opacity-0 data-starting-style:opacity-0"
      />
      <DialogPrimitive.Viewport className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <DialogPrimitive.Popup
          data-slot="dialog-content"
          className={cn(
            "flex max-h-full w-135 max-w-full flex-col overflow-hidden rounded-[16px] bg-surface shadow-lg outline-none transition-[scale,opacity] duration-150 ease-out data-ending-style:scale-[0.98] data-ending-style:opacity-0 data-starting-style:scale-[0.98] data-starting-style:opacity-0",
            className
          )}
          {...props}
        >
          {children}
        </DialogPrimitive.Popup>
      </DialogPrimitive.Viewport>
    </DialogPrimitive.Portal>
  )
}

/**
 * Cabeçalho com elemento opcional à esquerda (`leading`) e botão de fechar.
 * `closeDisabled` trava o X (ex.: enquanto o formulário salva).
 */
function DialogHeader({
  className,
  leading,
  closeDisabled = false,
  children,
  ...props
}: React.ComponentProps<"div"> & { leading?: React.ReactNode; closeDisabled?: boolean }) {
  return (
    <div
      data-slot="dialog-header"
      className={cn("flex shrink-0 items-center gap-3.25 px-6.5 pt-5.5 pb-4.5", className)}
      {...props}
    >
      {leading}
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">{children}</div>
      <DialogPrimitive.Close
        aria-label="Fechar"
        disabled={closeDisabled}
        className="inline-flex size-8.5 shrink-0 cursor-pointer items-center justify-center rounded-sm text-subtle transition-colors outline-none hover:bg-muted hover:text-ink focus-visible:ring-3 focus-visible:ring-ring/25 disabled:cursor-not-allowed disabled:opacity-40"
      >
        <X aria-hidden className="size-4.5" />
      </DialogPrimitive.Close>
    </div>
  )
}

function DialogTitle({ className, ...props }: DialogPrimitive.Title.Props) {
  return (
    <DialogPrimitive.Title
      data-slot="dialog-title"
      className={cn("truncate ht-h2 tracking-[-0.02em] text-ink", className)}
      {...props}
    />
  )
}

function DialogDescription({ className, ...props }: DialogPrimitive.Description.Props) {
  return (
    <DialogPrimitive.Description
      data-slot="dialog-description"
      className={cn("truncate text-[12.5px] text-subtle", className)}
      {...props}
    />
  )
}

function DialogBody({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="dialog-body"
      className={cn("flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-6.5 py-5.5", className)}
      {...props}
    />
  )
}

function DialogFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="dialog-footer"
      className={cn(
        "flex shrink-0 items-center gap-2.5 border-t border-border px-6.5 py-4",
        className
      )}
      {...props}
    />
  )
}

export {
  Dialog,
  DialogBody,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
}
