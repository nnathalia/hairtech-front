import * as React from "react"
import { TrendingDown, TrendingUp } from "lucide-react"

import { Card } from "@/shared/components/ui/card"
import { cn } from "@/shared/utils/cn"

/**
 * Stat card — Style Guide §08.
 * Indicador numérico de destaque (ex.: agendamentos hoje, faturamento do período).
 */
type StatCardProps = {
  label: string
  value: React.ReactNode
  icon?: React.ReactNode
  /** Variação percentual em relação ao período anterior (ex.: 12 → "+12%"). */
  trend?: number
  className?: string
}

function StatCard({ label, value, icon, trend, className }: StatCardProps) {
  const positive = trend !== undefined && trend >= 0

  return (
    <Card size="sm" className={cn("gap-4", className)}>
      <div className="flex items-start justify-between px-(--card-spacing)">
        {icon && (
          <span
            aria-hidden
            className="flex size-10 items-center justify-center rounded-lg bg-green-tint text-green [&_svg]:size-5"
          >
            {icon}
          </span>
        )}
        {trend !== undefined && (
          <span
            className={cn(
              "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-semibold tabular-nums",
              positive
                ? "bg-st-confirm/10 text-st-confirm"
                : "bg-st-cancel/10 text-st-cancel"
            )}
          >
            {positive ? (
              <TrendingUp aria-hidden className="size-3" />
            ) : (
              <TrendingDown aria-hidden className="size-3" />
            )}
            {positive ? "+" : ""}
            {trend}%
          </span>
        )}
      </div>
      <div className="flex flex-col gap-1 px-(--card-spacing)">
        <span className="ht-sub">{label}</span>
        <span className="ht-stat text-ink">{value}</span>
      </div>
    </Card>
  )
}

export { StatCard, type StatCardProps }
