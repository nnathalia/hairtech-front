import { Ban, CheckCheck, DollarSign, Minus, TrendingDown, TrendingUp, Wallet } from "lucide-react"

import { Card } from "@/shared/components/ui/card"
import { cn } from "@/shared/utils/cn"

import type { Billing } from "../types/billing"
import {
  comparisonDescription,
  comparisonLabel,
  formatChange,
  formatCount,
  formatMoney,
  formatPercent,
} from "../utils/format"

/** Indicadores do período (RF25): total, concluídos, ticket médio e cancelamentos. */
function BillingStats({ billing }: { billing: Billing }) {
  const { period, summary, comparison } = billing
  const versus = comparisonDescription(period, comparison.period)

  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <StatTile
        icon={<Wallet />}
        tone="gold"
        label="Faturamento total"
        value={formatMoney(summary.total)}
        trend={
          comparison.totalChange !== null && (
            <Trend value={comparison.totalChange} description={versus}>
              {formatChange(comparison.totalChange)}
            </Trend>
          )
        }
      />
      <StatTile
        icon={<CheckCheck />}
        label="Atendimentos concluídos"
        value={formatCount(summary.completed)}
        trend={
          <Trend value={comparison.completedChange} description={versus}>
            {formatChange(comparison.completedChange, "")} {comparisonLabel(period, comparison.period)}
          </Trend>
        }
      />
      <StatTile
        icon={<DollarSign />}
        label="Ticket médio"
        value={formatMoney(summary.averageTicket)}
        trend={
          comparison.averageTicketChange !== null && (
            <Trend value={comparison.averageTicketChange} description={versus}>
              {formatChange(comparison.averageTicketChange)}
            </Trend>
          )
        }
      />
      <StatTile
        icon={<Ban />}
        label="Cancelamentos"
        value={formatPercent(summary.cancellationRate)}
        note={`${formatCount(summary.canceled)} no período`}
      />
    </div>
  )
}

type StatTileProps = {
  icon: React.ReactNode
  /** O faturamento total ganha o destaque dourado do protótipo. */
  tone?: "green" | "gold"
  label: string
  value: string
  trend?: React.ReactNode
  note?: string
}

function StatTile({ icon, tone = "green", label, value, trend, note }: StatTileProps) {
  return (
    <Card className="gap-0 px-4.5 py-4.5">
      <div className="flex items-start justify-between gap-3">
        <span
          aria-hidden
          className={cn(
            "flex size-8.5 items-center justify-center rounded-lg [&_svg]:size-4.5",
            tone === "gold" ? "bg-gold-l text-gold-d" : "bg-green-tint text-green"
          )}
        >
          {icon}
        </span>
        {trend}
      </div>
      <span className="mt-4.5 text-[13px] text-subtle">{label}</span>
      <span className="mt-1 ht-stat text-ink">{value}</span>
      {note && <span className="mt-2 text-xs text-subtle">{note}</span>}
    </Card>
  )
}

/** Variação em relação ao período anterior, com seta conforme o sinal. */
function Trend({ value, description, children }: { value: number; description: string; children: React.ReactNode }) {
  const Icon = value > 0 ? TrendingUp : value < 0 ? TrendingDown : Minus
  return (
    <span
      title={`Variação ${description}`}
      className={cn(
        "inline-flex items-center gap-1 text-xs font-semibold whitespace-nowrap tabular-nums",
        value > 0 ? "text-green" : value < 0 ? "text-st-cancel" : "text-subtle"
      )}
    >
      <Icon aria-hidden className="size-3.5" />
      {children}
      <span className="sr-only">, {description}</span>
    </span>
  )
}

export { BillingStats }
