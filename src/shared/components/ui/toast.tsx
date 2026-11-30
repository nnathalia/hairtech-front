"use client"

import * as React from "react"
import { Toast } from "@base-ui/react/toast"
import {
  CircleCheck,
  CircleX,
  Info,
  TriangleAlert,
  X,
  type LucideIcon,
} from "lucide-react"

import { cn } from "@/shared/utils/cn"

/**
 * Toasts — Style Guide §08. Feedback pontual de ações.
 *
 * O <Toaster> já envolve a aplicação em src/app/layout.tsx. Em qualquer
 * componente cliente:
 *
 *   const toast = useToast()
 *   toast.success({ title: "Agendamento confirmado", description: "…" })
 */
type ToastType = "success" | "warning" | "error" | "info"

const TOAST_STYLES: Record<ToastType, { icon: LucideIcon; tone: string }> = {
  success: { icon: CircleCheck, tone: "bg-success-bg text-success" },
  warning: { icon: TriangleAlert, tone: "bg-st-pending-bg text-st-pending" },
  error: { icon: CircleX, tone: "bg-st-cancel-bg text-st-cancel" },
  info: { icon: Info, tone: "bg-st-progress-bg text-st-progress" },
}

function isToastType(value: unknown): value is ToastType {
  return typeof value === "string" && value in TOAST_STYLES
}

function Toaster({ children }: { children: React.ReactNode }) {
  return (
    <Toast.Provider>
      {children}
      <Toast.Portal>
        <Toast.Viewport className="fixed right-4 bottom-4 z-50 mx-auto w-[calc(100vw-2rem)] sm:right-8 sm:bottom-8 sm:w-[380px]">
          <ToastList />
        </Toast.Viewport>
      </Toast.Portal>
    </Toast.Provider>
  )
}

function ToastList() {
  const { toasts } = Toast.useToastManager()

  return toasts.map((toast) => {
    const type = isToastType(toast.type) ? toast.type : "info"
    const { icon: Icon, tone } = TOAST_STYLES[type]

    return (
      <Toast.Root
        key={toast.id}
        toast={toast}
        className={cn(
          "absolute right-0 bottom-0 z-[calc(1000-var(--toast-index))] w-full origin-bottom rounded-xl border border-border bg-surface shadow-lg select-none",
          "[--gap:0.75rem] [--peek:0.75rem] [--scale:calc(max(0,1-(var(--toast-index)*0.1)))] [--shrink:calc(1-var(--scale))] [--height:var(--toast-frontmost-height,var(--toast-height))] [--offset-y:calc(var(--toast-offset-y)*-1+calc(var(--toast-index)*var(--gap)*-1)+var(--toast-swipe-movement-y))]",
          "h-(--height) [transform:translateX(var(--toast-swipe-movement-x))_translateY(calc(var(--toast-swipe-movement-y)-(var(--toast-index)*var(--peek))-(var(--shrink)*var(--height))))_scale(var(--scale))] [transition:transform_0.5s_cubic-bezier(0.22,1,0.36,1),opacity_0.5s,height_0.15s]",
          "after:absolute after:top-full after:left-0 after:h-[calc(var(--gap)+1px)] after:w-full after:content-['']",
          "data-expanded:h-(--toast-height) data-expanded:[transform:translateX(var(--toast-swipe-movement-x))_translateY(var(--offset-y))]",
          "data-starting-style:[transform:translateY(150%)] data-ending-style:opacity-0 data-limited:opacity-0 [&[data-ending-style]:not([data-limited]):not([data-swipe-direction])]:[transform:translateY(150%)]",
          "data-ending-style:data-[swipe-direction=down]:[transform:translateY(calc(var(--toast-swipe-movement-y)+150%))] data-ending-style:data-[swipe-direction=right]:[transform:translateX(calc(var(--toast-swipe-movement-x)+150%))_translateY(var(--offset-y))]"
        )}
      >
        <Toast.Content className="flex items-start gap-3 overflow-hidden p-4 transition-opacity duration-250 data-behind:opacity-0 data-expanded:opacity-100">
          <span
            aria-hidden
            data-slot="toast-icon"
            className={cn(
              "flex size-8 shrink-0 items-center justify-center rounded-lg [&_svg]:size-4",
              tone
            )}
          >
            <Icon />
          </span>
          <div className="flex min-w-0 flex-1 flex-col gap-0.5 pt-0.5">
            <Toast.Title className="ht-h3 text-ink" />
            <Toast.Description className="ht-sub" />
          </div>
          <Toast.Close
            aria-label="Fechar notificação"
            className="flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-md text-subtle-2 transition-colors hover:bg-muted hover:text-ink focus-visible:ring-3 focus-visible:ring-ring/25 focus-visible:outline-none"
          >
            <X className="size-4" />
          </Toast.Close>
        </Toast.Content>
      </Toast.Root>
    )
  })
}

type ToastOptions = {
  title: React.ReactNode
  description?: React.ReactNode
  /** Tempo em ms até fechar sozinho. 0 mantém aberto. Padrão: 5000. */
  timeout?: number
}

function useToast() {
  const manager = Toast.useToastManager()

  return React.useMemo(() => {
    const show = (type: ToastType) => (options: ToastOptions) =>
      manager.add({ ...options, type, priority: type === "error" ? "high" : "low" })

    return {
      success: show("success"),
      warning: show("warning"),
      error: show("error"),
      info: show("info"),
      dismiss: manager.close,
    }
  }, [manager])
}

export { Toaster, useToast, type ToastType, type ToastOptions }
