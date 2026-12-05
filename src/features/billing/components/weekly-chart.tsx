import { Sparkles } from "lucide-react"

import { Card } from "@/shared/components/ui/card"
import { cn } from "@/shared/utils/cn"

import type { BillingPeriod, BillingWeek } from "../types/billing"
import { formatCount, formatDay, formatMoneyShort, periodLabel } from "../utils/format"

/** Acima disso os valores saem de cima das barras (ficam no `title` e no texto acessível). */
const MAX_VALUE_LABELS = 8
/** Quantos rótulos "Sem N" cabem no eixo; com mais semanas, aparecem de tantas em tantas. */
const MAX_AXIS_LABELS = 12
/** Parte da área do gráfico que a maior barra ocupa, deixando espaço para o valor acima dela. */
const MAX_BAR_HEIGHT = 85

type WeeklyChartProps = {
  period: BillingPeriod
  weeks: BillingWeek[]
}

/** Faturamento por semana do período (RF25), com a melhor semana em dourado. */
function WeeklyChart({ period, weeks }: WeeklyChartProps) {
  const max = Math.max(0, ...weeks.map((week) => week.total))
  const best = weeks.find((week) => week.best)
  const showValues = weeks.length <= MAX_VALUE_LABELS
  const axisStep = Math.ceil(weeks.length / MAX_AXIS_LABELS)

  return (
    <Card className="gap-0 px-5.5 pt-5 pb-4.5 xl:min-h-80">
      <div className="flex items-start justify-between gap-3">
        <div className="flex flex-col gap-0.5">
          <h2 className="ht-h3 text-ink">Faturamento por semana</h2>
          <p className="text-xs text-subtle">{periodLabel(period)}</p>
        </div>
        {best && (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-gold-l px-2.5 py-1 text-xs font-semibold text-gold-ink">
            <Sparkles aria-hidden className="size-3.5 text-gold-d" />
            Melhor: {best.label}
          </span>
        )}
      </div>

      {/* No desktop, o gráfico cresce até a altura do card "Por serviço". */}
      <div className="relative mt-4 xl:flex xl:min-h-0 xl:flex-1 xl:flex-col">
        {max === 0 && (
          <p className="absolute inset-x-0 top-1/3 text-center ht-sub">Nenhum atendimento concluído no período.</p>
        )}
        <ol
          aria-label="Faturamento por semana"
          className={cn(
            "flex h-73 items-stretch xl:h-auto xl:min-h-0 xl:flex-1",
            weeks.length > MAX_VALUE_LABELS ? "gap-1.5" : "gap-4"
          )}
        >
          {weeks.map((week, index) => {
            const height = max === 0 ? 0 : Math.max((week.total / max) * MAX_BAR_HEIGHT, week.total > 0 ? 1.5 : 0)
            const range = `${formatDay(week.dateFrom)} a ${formatDay(week.dateTo)}`
            const completed = `${formatCount(week.completed)} ${week.completed === 1 ? "atendimento" : "atendimentos"}`
            const showAxisLabel = index % axisStep === 0

            return (
              <li
                key={week.dateFrom}
                title={`${week.label} (${range}): ${formatMoneyShort(week.total)}, ${completed}`}
                className="flex min-w-0 flex-1 flex-col items-center"
              >
                <span className="sr-only">
                  {week.label}, {range}: {formatMoneyShort(week.total)}, {completed}
                  {week.best && ", melhor semana"}
                </span>
                <div aria-hidden className="relative w-full flex-1">
                  {showValues && week.total > 0 && (
                    <span
                      className="absolute inset-x-0 text-center text-xs font-bold whitespace-nowrap text-green-d tabular-nums"
                      style={{ bottom: `calc(${height}% + 0.5rem)` }}
                    >
                      {formatMoneyShort(week.total)}
                    </span>
                  )}
                  <span
                    className={cn(
                      "absolute bottom-0 left-1/2 w-full max-w-20 -translate-x-1/2 rounded-t-lg transition-[height]",
                      week.best ? "bg-gold" : "bg-green"
                    )}
                    style={{ height: `${height}%` }}
                  />
                </div>
                <span
                  aria-hidden
                  className={cn(
                    "mt-2.5 text-[12.5px] whitespace-nowrap text-subtle",
                    !showAxisLabel && "invisible"
                  )}
                >
                  {week.label}
                </span>
              </li>
            )
          })}
        </ol>
      </div>
    </Card>
  )
}

export { WeeklyChart }
