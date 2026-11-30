import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/shared/utils/cn"

/**
 * Badge — Style Guide §06.
 * Pastilha colorida com ponto indicador. Os tons seguem as cores de status,
 * que compartilham saturação e luminosidade (só o matiz muda).
 */
const badgeVariants = cva(
  "inline-flex h-6 shrink-0 items-center gap-1.5 rounded-full px-2.5 text-xs font-semibold whitespace-nowrap [&_svg]:size-3 [&_svg]:shrink-0",
  {
    variants: {
      tone: {
        success: "bg-st-confirm-bg text-st-confirm",
        done: "bg-st-done-bg text-st-done",
        info: "bg-st-progress-bg text-st-progress",
        danger: "bg-st-cancel-bg text-st-cancel",
        pending: "bg-st-pending-bg text-st-pending",
        neutral: "bg-st-neutral-bg text-st-neutral",
        gold: "bg-gold text-gold-ink",
      },
    },
    defaultVariants: {
      tone: "neutral",
    },
  }
)

type BadgeProps = React.ComponentProps<"span"> &
  VariantProps<typeof badgeVariants> & {
    /** Exibe o ponto indicador à esquerda do texto. */
    dot?: boolean
  }

function Badge({ className, tone, dot = false, children, ...props }: BadgeProps) {
  return (
    <span
      data-slot="badge"
      className={cn(badgeVariants({ tone }), className)}
      {...props}
    >
      {dot && <span aria-hidden className="size-1.5 rounded-full bg-current" />}
      {children}
    </span>
  )
}

export { Badge, badgeVariants, type BadgeProps }
