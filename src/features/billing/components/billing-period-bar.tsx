"use client"

import * as React from "react"
import { ArrowRight, CalendarDays } from "lucide-react"

import { DateFilter } from "@/shared/components/ui/date-filter"
import { cn } from "@/shared/utils/cn"

import type { BillingPeriod, BillingPreset } from "../types/billing"
import { maxDateTo, minDateFrom, presetOf, presetPeriod } from "../utils/billing-period"
import { formatDayShort } from "../utils/format"
import { ReportButton } from "./report-button"

const PRESETS: { value: BillingPreset; label: string }[] = [
  { value: "today", label: "Hoje" },
  { value: "week", label: "Semana" },
  { value: "month", label: "Mês" },
  { value: "custom", label: "Personalizado" },
]

type BillingPeriodBarProps = {
  period: BillingPeriod
  today: string
  onPeriodChange: (period: BillingPeriod) => void
}

/** Atalhos de período, datas de início e fim e o botão do relatório (RF26). */
function BillingPeriodBar({ period, today, onPeriodChange }: BillingPeriodBarProps) {
  const [startOpen, setStartOpen] = React.useState(false)
  const active = presetOf(period, today)

  function choosePreset(preset: BillingPreset) {
    // "Personalizado" não tem datas próprias: abre o início para escolher.
    if (preset === "custom") return setStartOpen(true)
    onPeriodChange(presetPeriod(preset, today))
  }

  return (
    <div className="flex flex-wrap items-center gap-3">
      <div
        role="group"
        aria-label="Período"
        className="inline-flex shrink-0 items-center gap-0.5 rounded-lg border border-border bg-canvas p-0.75"
      >
        {PRESETS.map(({ value, label }) => (
          <button
            key={value}
            type="button"
            aria-pressed={active === value}
            onClick={() => choosePreset(value)}
            className={cn(
              "h-8 cursor-pointer rounded-sm px-4 text-[13.5px] font-medium text-subtle transition-colors outline-none hover:text-ink focus-visible:ring-3 focus-visible:ring-ring/25",
              active === value && "bg-surface font-semibold text-ink shadow-sm"
            )}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="ml-auto flex flex-wrap items-center gap-3">
        <div className="flex items-center gap-2.5">
          <DateFilter
            variant="field"
            label="Data inicial"
            icon={<CalendarDays />}
            value={period.dateFrom}
            min={minDateFrom(period.dateTo)}
            max={period.dateTo}
            formatValue={formatDayShort}
            open={startOpen}
            onOpenChange={setStartOpen}
            onValueChange={(dateFrom) => onPeriodChange({ ...period, dateFrom })}
            className="w-42"
          />
          <ArrowRight aria-hidden className="size-4 shrink-0 text-subtle-2" />
          <DateFilter
            variant="field"
            label="Data final"
            icon={<CalendarDays />}
            value={period.dateTo}
            min={period.dateFrom}
            max={maxDateTo(period.dateFrom)}
            formatValue={formatDayShort}
            onValueChange={(dateTo) => onPeriodChange({ ...period, dateTo })}
            className="w-42"
          />
        </div>
        <ReportButton period={period} />
      </div>
    </div>
  )
}

export { BillingPeriodBar }
