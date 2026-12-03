"use client"

import * as React from "react"
import { Dialog as SheetPrimitive } from "@base-ui/react/dialog"
import { X } from "lucide-react"

import { cn } from "@/shared/utils/cn"

/**
 * Painel lateral (drawer) que entra pela direita sobre a tela escurecida.
 * Para detalhes de um item sem sair da lista (ex.: tela 31b · detalhe do evento).
 *
 *   <Sheet open={open} onOpenChange={setOpen}>
 *     <SheetContent>
 *       <SheetHeader>
 *         <SheetTitle>Detalhes do evento</SheetTitle>
 *       </SheetHeader>
 *       <SheetBody>…</SheetBody>
 *     </SheetContent>
 *   </Sheet>
 */
const Sheet = SheetPrimitive.Root
const SheetClose = SheetPrimitive.Close

function SheetContent({ className, children, ...props }: SheetPrimitive.Popup.Props) {
  return (
    <SheetPrimitive.Portal>
      <SheetPrimitive.Backdrop
        data-slot="sheet-backdrop"
        className="fixed inset-0 z-50 min-h-dvh bg-scrim/40 transition-opacity duration-200 data-ending-style:opacity-0 data-starting-style:opacity-0"
      />
      <SheetPrimitive.Popup
        data-slot="sheet-content"
        className={cn(
          "fixed inset-y-0 right-0 z-50 flex w-104 max-w-full flex-col bg-surface shadow-lg outline-none transition-transform duration-200 ease-out data-ending-style:translate-x-full data-starting-style:translate-x-full",
          className
        )}
        {...props}
      >
        {children}
      </SheetPrimitive.Popup>
    </SheetPrimitive.Portal>
  )
}

/** Cabeçalho com título, ações opcionais (ex.: "marcar todas como lidas") e botão de fechar. */
function SheetHeader({
  className,
  children,
  actions,
  ...props
}: React.ComponentProps<"div"> & { actions?: React.ReactNode }) {
  return (
    <div
      data-slot="sheet-header"
      className={cn("flex shrink-0 items-center gap-3 border-b border-border px-6 py-5", className)}
      {...props}
    >
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">{children}</div>
      {actions}
      <SheetPrimitive.Close
        aria-label="Fechar"
        className="inline-flex size-8.5 shrink-0 cursor-pointer items-center justify-center rounded-sm text-subtle transition-colors outline-none hover:bg-muted hover:text-ink focus-visible:ring-3 focus-visible:ring-ring/25"
      >
        <X aria-hidden className="size-4.5" />
      </SheetPrimitive.Close>
    </div>
  )
}

function SheetTitle({ className, ...props }: SheetPrimitive.Title.Props) {
  return (
    <SheetPrimitive.Title
      data-slot="sheet-title"
      className={cn("truncate font-heading text-lg font-semibold text-ink", className)}
      {...props}
    />
  )
}

function SheetDescription({ className, ...props }: SheetPrimitive.Description.Props) {
  return (
    <SheetPrimitive.Description
      data-slot="sheet-description"
      className={cn("text-[12.5px] text-subtle", className)}
      {...props}
    />
  )
}

function SheetBody({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="sheet-body"
      className={cn("flex min-h-0 flex-1 flex-col overflow-y-auto px-6 py-5.5", className)}
      {...props}
    />
  )
}

export { Sheet, SheetBody, SheetClose, SheetContent, SheetDescription, SheetHeader, SheetTitle }
