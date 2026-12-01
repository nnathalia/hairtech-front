"use client"

import * as React from "react"
import { AlertDialog as AlertDialogPrimitive } from "@base-ui/react/alert-dialog"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/shared/utils/cn"

/**
 * Diálogo de confirmação — pede uma resposta antes de seguir (inativar,
 * excluir, cancelar). Ícone em círculo, título, descrição, um bloco opcional
 * de contexto e duas ações lado a lado.
 *
 *   <AlertDialog open={open} onOpenChange={setOpen}>
 *     <AlertDialogContent>
 *       <AlertDialogIcon tone="success"><Ban /></AlertDialogIcon>
 *       <AlertDialogTitle>Inativar este usuário?</AlertDialogTitle>
 *       <AlertDialogDescription>…</AlertDialogDescription>
 *       <AlertDialogFooter>
 *         <AlertDialogClose render={<Button variant="outline" />}>Cancelar</AlertDialogClose>
 *         <Button onClick={confirm}>Sim, inativar</Button>
 *       </AlertDialogFooter>
 *     </AlertDialogContent>
 *   </AlertDialog>
 */
const AlertDialog = AlertDialogPrimitive.Root
const AlertDialogClose = AlertDialogPrimitive.Close

function AlertDialogContent({
  className,
  children,
  ...props
}: AlertDialogPrimitive.Popup.Props) {
  return (
    <AlertDialogPrimitive.Portal>
      <AlertDialogPrimitive.Backdrop
        data-slot="alert-dialog-backdrop"
        className="fixed inset-0 z-50 min-h-dvh bg-scrim/50 backdrop-blur-[1px] transition-opacity duration-150 data-ending-style:opacity-0 data-starting-style:opacity-0"
      />
      <AlertDialogPrimitive.Popup
        data-slot="alert-dialog-content"
        className={cn(
          "fixed top-1/2 left-1/2 z-50 flex w-102 max-w-[calc(100vw-2rem)] -translate-x-1/2 -translate-y-1/2 flex-col items-center rounded-[16px] bg-surface px-7 pt-7 pb-6 text-center shadow-lg outline-none transition-[scale,opacity] duration-150 ease-out data-ending-style:scale-[0.98] data-ending-style:opacity-0 data-starting-style:scale-[0.98] data-starting-style:opacity-0",
          className
        )}
        {...props}
      >
        {children}
      </AlertDialogPrimitive.Popup>
    </AlertDialogPrimitive.Portal>
  )
}

const alertDialogIconVariants = cva(
  "mb-4 flex size-14 shrink-0 items-center justify-center rounded-full [&_svg]:size-6.5",
  {
    variants: {
      tone: {
        success: "bg-green-tint text-green-d",
        warning: "bg-st-pending-bg text-st-pending",
        danger: "bg-st-cancel-bg text-st-cancel",
      },
    },
    defaultVariants: { tone: "success" },
  }
)

function AlertDialogIcon({
  className,
  tone,
  ...props
}: React.ComponentProps<"span"> & VariantProps<typeof alertDialogIconVariants>) {
  return (
    <span
      aria-hidden
      data-slot="alert-dialog-icon"
      className={cn(alertDialogIconVariants({ tone }), className)}
      {...props}
    />
  )
}

function AlertDialogTitle({ className, ...props }: AlertDialogPrimitive.Title.Props) {
  return (
    <AlertDialogPrimitive.Title
      data-slot="alert-dialog-title"
      className={cn(
        "font-heading text-[19px] font-semibold tracking-[-0.02em] text-ink",
        className
      )}
      {...props}
    />
  )
}

function AlertDialogDescription({
  className,
  ...props
}: AlertDialogPrimitive.Description.Props) {
  return (
    <AlertDialogPrimitive.Description
      data-slot="alert-dialog-description"
      className={cn("mt-2 ht-sub", className)}
      {...props}
    />
  )
}

function AlertDialogFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="alert-dialog-footer"
      className={cn("mt-5 grid w-full grid-cols-2 gap-2.5", className)}
      {...props}
    />
  )
}

export {
  AlertDialog,
  AlertDialogClose,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogIcon,
  AlertDialogTitle,
}
