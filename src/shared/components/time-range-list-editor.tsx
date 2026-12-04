"use client"

import { Clock, Plus, X } from "lucide-react"

import {
  formatRange,
  MAX_TIME_RANGES,
  sortRanges,
  validateRanges,
  type TimeRange,
} from "@/shared/utils/time-ranges"

import { TimeRangePopover } from "./time-range-popover"

/** Próxima faixa sugerida: 1 hora depois da última, com 3 horas de duração (limitada ao dia). */
function suggestNext(ranges: readonly TimeRange[]): TimeRange {
  const last = sortRanges(ranges).at(-1)
  if (!last) return { startTime: "09:00", endTime: "18:00" }
  const hour = Math.min(Number(last.endTime.slice(0, 2)) + 1, 22)
  const pad = (value: number) => String(value).padStart(2, "0")
  return { startTime: `${pad(hour)}:00`, endTime: `${pad(Math.min(hour + 3, 23))}:00` }
}

type TimeRangeListEditorProps = {
  /** Faixas em ordem de início. */
  ranges: TimeRange[]
  /** Nova lista (já ordenada) após adicionar, editar ou remover uma faixa. */
  onChange: (ranges: TimeRange[]) => void
  /** Id do rótulo da lista (ex.: o nome do dia). */
  labelledBy: string
  /** Contexto dos rótulos acessíveis dos botões (ex.: "de segunda"). */
  context?: string
  /** Conteúdo exibido quando não há faixas. */
  empty?: React.ReactNode
}

/**
 * Faixas de horário editáveis: cada chip abre o popover de edição, o "×"
 * remove e "+ Faixa" adiciona. Usado no turno padrão (tela 28b) e na
 * Minha Jornada (tela 29).
 */
function TimeRangeListEditor({ ranges, onChange, labelledBy, context, empty }: TimeRangeListEditorProps) {
  const suffix = context ? ` ${context}` : ""

  function commit(next: TimeRange[]) {
    onChange(sortRanges(next))
  }

  /** Confere a faixa contra as demais (a `ignore` é a que está sendo editada). */
  function checkAgainstOthers(ignore?: number) {
    return (candidate: TimeRange) => validateRanges([...ranges.filter((_, index) => index !== ignore), candidate])
  }

  return (
    <ul aria-labelledby={labelledBy} className="flex min-w-0 flex-1 flex-wrap items-center gap-2">
      {ranges.length === 0 && empty && <li className="text-[13px] text-subtle">{empty}</li>}
      {ranges.map((range, index) => (
        <li
          key={`${range.startTime}-${range.endTime}`}
          className="flex h-8 items-center overflow-hidden rounded-md border border-border bg-surface text-[13px] font-medium text-ink"
        >
          <TimeRangePopover
            range={range}
            check={checkAgainstOthers(index)}
            onSubmit={(next) => commit(ranges.map((item, position) => (position === index ? next : item)))}
            trigger={
              <button
                type="button"
                aria-label={`Editar faixa ${formatRange(range)}${suffix}`}
                className="flex h-full cursor-pointer items-center gap-1.75 pr-1 pl-3 outline-none hover:text-green-d focus-visible:ring-3 focus-visible:ring-ring/25 focus-visible:ring-inset"
              >
                <Clock aria-hidden className="size-3.25 text-subtle" />
                {formatRange(range)}
              </button>
            }
          />
          <button
            type="button"
            onClick={() => commit(ranges.filter((_, position) => position !== index))}
            aria-label={`Remover faixa ${formatRange(range)}${suffix}`}
            className="flex h-full cursor-pointer items-center pr-2.5 pl-1 text-subtle outline-none hover:text-st-cancel focus-visible:ring-3 focus-visible:ring-ring/25 focus-visible:ring-inset"
          >
            <X aria-hidden className="size-3.25" />
          </button>
        </li>
      ))}
      {ranges.length < MAX_TIME_RANGES && (
        <li>
          <TimeRangePopover
            suggestion={suggestNext(ranges)}
            check={checkAgainstOthers()}
            onSubmit={(next) => commit([...ranges, next])}
            trigger={
              <button
                type="button"
                aria-label={context ? `Adicionar faixa ${context}` : undefined}
                className="flex h-8 cursor-pointer items-center gap-1.25 rounded-md px-2 text-[13px] font-semibold text-green outline-none hover:bg-green-tint focus-visible:ring-3 focus-visible:ring-ring/25"
              >
                <Plus aria-hidden className="size-3.75" />
                Faixa
              </button>
            }
          />
        </li>
      )}
    </ul>
  )
}

/** Faixa somente leitura, no mesmo formato do chip editável (tela 09). */
function TimeRangeChip({ range }: { range: TimeRange }) {
  return (
    <span className="flex h-8 items-center gap-1.75 rounded-md border border-border bg-surface px-3 text-[13px] font-medium text-ink">
      <Clock aria-hidden className="size-3.25 text-subtle" />
      {formatRange(range)}
    </span>
  )
}

export { TimeRangeChip, TimeRangeListEditor }
