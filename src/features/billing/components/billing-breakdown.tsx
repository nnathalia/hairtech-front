"use client"

import * as React from "react"

import { Card } from "@/shared/components/ui/card"
import { FilterMenu, type FilterOption } from "@/shared/components/ui/filter-menu"
import { cn } from "@/shared/utils/cn"
import { SCROLL_AREA_CLASS } from "@/shared/utils/scroll-area"

import type { Billing, BillingGrouping } from "../types/billing"
import { formatCount, formatMoney, formatMoneyShort, formatPercent } from "../utils/format"

const GROUPINGS: Record<BillingGrouping, { option: string; title: string }> = {
  byService: { option: "Serviço", title: "Por serviço" },
  byProfessional: { option: "Profissional", title: "Por profissional" },
  byCategory: { option: "Categoria", title: "Por categoria" },
}

const OPTIONS: FilterOption<BillingGrouping>[] = (Object.keys(GROUPINGS) as BillingGrouping[]).map((value) => ({
  value,
  label: GROUPINGS[value].option,
}))

/**
 * Faturamento do período por serviço, profissional ou categoria (RF25), do
 * maior para o menor. A barra é relativa ao primeiro (o de maior faturamento).
 */
function BillingBreakdown({ billing }: { billing: Billing }) {
  const [grouping, setGrouping] = React.useState<BillingGrouping>("byService")
  const groups = billing[grouping]
  const max = Math.max(0, ...groups.map((group) => group.total))
  const titleId = React.useId()

  return (
    // No desktop, cabe na altura da tela (com um mínimo) e só a lista rola.
    <Card className="gap-0 py-0 xl:max-h-full xl:min-h-80">
      <div className="flex shrink-0 items-center justify-between gap-3 border-b border-border px-5 py-4">
        <h2 id={titleId} className="ht-h3 text-ink">
          {GROUPINGS[grouping].title}
        </h2>
        <FilterMenu
          label="Agrupar por"
          showLabel={false}
          value={grouping}
          options={OPTIONS}
          onValueChange={setGrouping}
          className="h-8"
        />
      </div>

      {groups.length === 0 ? (
        // `flex-1`: centraliza a mensagem no espaço livre quando o card estica com a grade.
        <p className="flex flex-1 items-center justify-center px-5 py-10 text-center ht-sub">
          Nenhum atendimento concluído no período.
        </p>
      ) : (
        <ol aria-labelledby={titleId} className={cn(
            // `relative`: prende os textos `sr-only` dos itens na área que rola (sem isso, alongam a página).
            "relative flex max-h-130 flex-col gap-4.5 px-5 py-4 xl:max-h-none xl:min-h-0 xl:flex-1",
            SCROLL_AREA_CLASS
          )}
        >
          {groups.map((group) => (
            <li
              key={group.id}
              title={`${group.name}: ${formatMoney(group.total)}, ${formatPercent(group.share)} do período`}
              className="flex flex-col gap-2"
            >
              <div className="flex items-baseline justify-between gap-3">
                <span className="min-w-0 truncate text-[13.5px] font-semibold text-ink">
                  {group.name}
                  <span className="font-normal text-subtle-2">
                    {" · "}
                    {formatCount(group.completed)}×
                    <span className="sr-only"> {group.completed === 1 ? "atendimento" : "atendimentos"}</span>
                  </span>
                </span>
                <span className="shrink-0 text-[13.5px] font-bold text-ink tabular-nums">
                  {formatMoneyShort(group.total)}
                </span>
              </div>
              <span aria-hidden className="h-1.5 overflow-hidden rounded-full bg-divider">
                <span
                  className="block h-full rounded-full bg-green"
                  style={{ width: `${max === 0 ? 0 : (group.total / max) * 100}%` }}
                />
              </span>
            </li>
          ))}
        </ol>
      )}

      {/* `mt-auto`: o total fica sempre no rodapé do card, mesmo com a lista vazia ou curta. */}
      <div className="mt-auto flex shrink-0 items-center justify-between gap-3 border-t border-border px-5 py-4">
        <span className="text-[13px] text-subtle">Total do período</span>
        <span className="font-heading text-xl font-extrabold tracking-[-0.02em] text-green tabular-nums">
          {formatMoney(billing.summary.total)}
        </span>
      </div>
    </Card>
  )
}

export { BillingBreakdown }
