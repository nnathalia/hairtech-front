"use client"

import * as React from "react"
import { Popover } from "@base-ui/react/popover"
import { ChevronDown } from "lucide-react"

import { cn } from "@/shared/utils/cn"

import { Button } from "./button"
import { Input } from "./input"

type DateFilterProps = {
  /** Nome do filtro, exibido antes da data ("Início"). */
  label: string
  icon?: React.ReactNode
  /** Data no formato AAAA-MM-DD. */
  value: string
  onValueChange: (value: string) => void
  /** Limites aceitos (AAAA-MM-DD), ex.: o início não passa do fim. */
  min?: string
  max?: string
  /**
   * `pill` (padrão): pílula dos filtros ("Início: 01/06/2026 ▾").
   * `field`: campo retangular só com a data ("01 jun 2026"), para barras de período.
   */
  variant?: "pill" | "field"
  /** Como a data aparece no gatilho. Padrão: "01/06/2026". */
  formatValue?: (value: string) => string
  /** Abertura controlada (ex.: abrir o início ao escolher "Personalizado"). */
  open?: boolean
  onOpenChange?: (open: boolean) => void
  className?: string
}

const TRIGGER_CLASS = {
  pill: "h-8.5 gap-1.75 rounded-full px-3.25 text-[13px] font-medium hover:border-green-border hover:bg-green-tint data-popup-open:border-green-border data-popup-open:bg-green-tint",
  field:
    "h-9.5 gap-2.5 rounded-sm px-3 text-[13.5px] hover:border-green-border data-popup-open:border-green data-popup-open:ring-3 data-popup-open:ring-green/15",
} as const

/** "2026-06-01" → "01/06/2026". */
function formatDay(date: string) {
  const [year, month, day] = date.split("-")
  return `${day}/${month}/${year}`
}

/**
 * Filtro de data em pílula ("Início: 01/06/2026 ▾"), no mesmo visual do
 * `FilterMenu`, ou em campo (`variant="field"`). Abre um campo de data; a
 * escolha só vale ao aplicar, para a digitação do ano não disparar uma
 * consulta a cada dígito.
 */
function DateFilter({
  label,
  icon,
  value,
  onValueChange,
  min,
  max,
  variant = "pill",
  formatValue = formatDay,
  open: openProp,
  onOpenChange,
  className,
}: DateFilterProps) {
  const [openState, setOpenState] = React.useState(false)
  const open = openProp ?? openState
  const setOpen = (next: boolean) => {
    setOpenState(next)
    onOpenChange?.(next)
  }
  const [draft, setDraft] = React.useState(value)
  const inputId = React.useId()

  const valid = draft !== "" && (!min || draft >= min) && (!max || draft <= max)

  function handleOpenChange(next: boolean) {
    if (next) setDraft(value)
    setOpen(next)
  }

  function apply(event: React.FormEvent) {
    event.preventDefault()
    if (!valid) return
    setOpen(false)
    if (draft !== value) onValueChange(draft)
  }

  return (
    <Popover.Root open={open} onOpenChange={handleOpenChange}>
      <Popover.Trigger
        data-slot="date-filter"
        aria-label={`${label}: ${formatValue(value)}`}
        className={cn(
          "inline-flex shrink-0 cursor-pointer items-center border border-border bg-surface whitespace-nowrap text-ink transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/25 [&_svg]:shrink-0",
          TRIGGER_CLASS[variant],
          className
        )}
      >
        {icon && (
          <span aria-hidden className={cn("text-subtle", variant === "pill" ? "[&_svg]:size-3.75" : "[&_svg]:size-4")}>
            {icon}
          </span>
        )}
        {variant === "pill" ? `${label}: ${formatValue(value)}` : formatValue(value)}
        {variant === "pill" && <ChevronDown aria-hidden className="size-3.5 text-subtle" />}
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Positioner className="z-50 outline-none" sideOffset={6} align="start">
          <Popover.Popup className="w-60 origin-(--transform-origin) rounded-lg border border-border bg-surface p-3 shadow-md outline-none transition-[scale,opacity] duration-100 ease-out data-ending-style:scale-[0.98] data-ending-style:opacity-0 data-starting-style:scale-[0.98] data-starting-style:opacity-0">
            <form onSubmit={apply} className="flex flex-col gap-2.5">
              <label htmlFor={inputId} className="text-[12.5px] font-medium text-subtle">
                {label}
              </label>
              <Input
                id={inputId}
                type="date"
                value={draft}
                min={min}
                max={max}
                required
                onChange={(event) => setDraft(event.target.value)}
                aria-invalid={draft !== "" && !valid ? true : undefined}
                className="h-10"
              />
              <Button type="submit" size="sm" disabled={!valid}>
                Aplicar
              </Button>
            </form>
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  )
}

export { DateFilter, type DateFilterProps }
