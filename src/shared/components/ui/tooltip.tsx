"use client"

import * as React from "react"
import { Tooltip as BaseTooltip } from "@base-ui/react/tooltip"

import { cn } from "@/shared/utils/cn"

type TooltipProps = {
  /** Texto curto exibido no balão. */
  content: React.ReactNode
  /** Elemento que dispara o tooltip (um único elemento focável, ex.: botão). */
  children: React.ReactElement<Record<string, unknown>>
  side?: "top" | "right" | "bottom" | "left"
  align?: "start" | "center" | "end"
  className?: string
}

/**
 * Balão de dica do design system: aparece no hover e no foco do teclado.
 * Use para rotular botões só com ícone (o botão continua com o próprio `aria-label`).
 */
function Tooltip({ content, children, side = "top", align = "center", className }: TooltipProps) {
  return (
    <BaseTooltip.Root>
      <BaseTooltip.Trigger delay={300} render={children} />
      <BaseTooltip.Portal>
        <BaseTooltip.Positioner className="z-50 outline-none" side={side} align={align} sideOffset={6}>
          <BaseTooltip.Popup
            className={cn(
              "origin-(--transform-origin) rounded-[7px] border border-border bg-surface px-2.5 py-1.5 text-xs font-medium whitespace-nowrap text-ink shadow-lg outline-none transition-[scale,opacity] duration-100 ease-out data-ending-style:scale-[0.98] data-ending-style:opacity-0 data-starting-style:scale-[0.98] data-starting-style:opacity-0",
              className
            )}
          >
            {content}
          </BaseTooltip.Popup>
        </BaseTooltip.Positioner>
      </BaseTooltip.Portal>
    </BaseTooltip.Root>
  )
}

export { Tooltip }
