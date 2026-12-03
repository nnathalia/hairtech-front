"use client"

import * as React from "react"
import { Check, Clock, Info, LoaderCircle, Plus, TriangleAlert, X } from "lucide-react"

import { Button } from "@/shared/components/ui/button"
import { useToast } from "@/shared/components/ui/toast"

import { saveDefaultShiftAction } from "../actions/default-shift-actions"
import type { ShiftConflictAppointment, TimeRange } from "../types/default-shift"
import {
  formatDay,
  formatRange,
  MAX_TIME_RANGES,
  sameRanges,
  sortRanges,
  validateRanges,
} from "../utils/time-ranges"
import { TimeRangePopover } from "./time-range-popover"

/** Quantos agendamentos em conflito listar antes do "e mais N". */
const CONFLICTS_SHOWN = 5

/** Próxima faixa sugerida: 1 hora depois da última, com 3 horas de duração (limitada ao dia). */
function suggestNext(ranges: TimeRange[]): TimeRange {
  const last = sortRanges(ranges).at(-1)
  if (!last) return { startTime: "09:00", endTime: "18:00" }
  const hour = Math.min(Number(last.endTime.slice(0, 2)) + 1, 22)
  const pad = (value: number) => String(value).padStart(2, "0")
  return { startTime: `${pad(hour)}:00`, endTime: `${pad(Math.min(hour + 3, 23))}:00` }
}

type DefaultShiftEditorProps = {
  /** Faixas salvas na API. */
  initialRanges: TimeRange[]
}

/** Tela 28b · Configurações · Turno padrão — RF18 (apenas Administrador). */
function DefaultShiftEditor({ initialRanges }: DefaultShiftEditorProps) {
  const toast = useToast()
  const [saved, setSaved] = React.useState(initialRanges)
  const [ranges, setRanges] = React.useState(() => sortRanges(initialRanges))
  const [error, setError] = React.useState<string | null>(null)
  const [conflict, setConflict] = React.useState<{ message: string; appointments: ShiftConflictAppointment[] } | null>(null)
  const [pending, startTransition] = React.useTransition()

  const dirty = !sameRanges(ranges, saved)

  function update(next: TimeRange[]) {
    setRanges(sortRanges(next))
    setError(null)
    setConflict(null)
  }

  /** Confere a faixa contra as demais (a `ignore` é a que está sendo editada). */
  function checkAgainstOthers(ignore?: number) {
    return (candidate: TimeRange) => validateRanges([...ranges.filter((_, index) => index !== ignore), candidate])
  }

  function save() {
    const problem = validateRanges(ranges)
    if (problem) {
      setError(problem)
      return
    }
    startTransition(async () => {
      const result = await saveDefaultShiftAction(ranges)
      if (result.status === "conflict") {
        setConflict({ message: result.message, appointments: result.appointments })
        return
      }
      if (result.status === "error") {
        setError(result.message)
        return
      }
      setSaved(result.timeRanges)
      setRanges(sortRanges(result.timeRanges))
      toast.success({
        title: "Turno padrão salvo",
        description: "As novas faixas já valem para os dias autorizados sem jornada própria.",
      })
    })
  }

  return (
    <section
      aria-labelledby="default-shift-title"
      className="flex w-full flex-col overflow-hidden rounded-lg border border-border bg-surface"
    >
      <header className="flex flex-wrap items-center gap-3 border-b border-border px-5 py-4">
        <div className="flex min-w-0 flex-1 flex-col gap-px">
          <h2 id="default-shift-title" className="ht-h3 text-ink">
            Turno padrão do estabelecimento
          </h2>
          <p className="text-xs text-subtle">Aplicado quando o dia autorizado não possui faixa própria cadastrada</p>
        </div>
        <Button size="sm" onClick={save} disabled={!dirty || pending}>
          {pending ? <LoaderCircle aria-hidden className="animate-spin" /> : <Check aria-hidden />}
          Salvar turno padrão
        </Button>
      </header>

      <div className="flex flex-col px-5.5 pt-1.5 pb-4.5">
        <div className="flex flex-wrap items-center gap-4 border-b border-divider py-3.25">
          <span id="ranges-label" className="w-27 shrink-0 text-[13.5px] font-semibold text-ink">
            Faixas do turno
          </span>
          <ul aria-labelledby="ranges-label" className="flex min-w-0 flex-1 flex-wrap items-center gap-2">
            {ranges.length === 0 && (
              <li className="text-[13px] text-subtle">Nenhuma faixa cadastrada. Adicione a primeira.</li>
            )}
            {ranges.map((range, index) => (
              <li
                key={`${range.startTime}-${range.endTime}`}
                className="flex h-8 items-center overflow-hidden rounded-md border border-border bg-surface text-[13px] font-medium text-ink"
              >
                <TimeRangePopover
                  range={range}
                  check={checkAgainstOthers(index)}
                  onSubmit={(next) => update(ranges.map((item, position) => (position === index ? next : item)))}
                  trigger={
                    <button
                      type="button"
                      aria-label={`Editar faixa ${formatRange(range)}`}
                      className="flex h-full cursor-pointer items-center gap-1.75 pr-1 pl-3 outline-none hover:text-green-d focus-visible:ring-3 focus-visible:ring-ring/25 focus-visible:ring-inset"
                    >
                      <Clock aria-hidden className="size-3.25 text-subtle" />
                      {formatRange(range)}
                    </button>
                  }
                />
                <button
                  type="button"
                  onClick={() => update(ranges.filter((_, position) => position !== index))}
                  aria-label={`Remover faixa ${formatRange(range)}`}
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
                  onSubmit={(next) => update([...ranges, next])}
                  trigger={
                    <button
                      type="button"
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
        </div>

        {error && (
          <p role="alert" className="mt-3.5 flex items-start gap-2.5 rounded-lg border border-st-cancel-border bg-st-cancel-bg px-3.5 py-2.75 text-[12.5px] text-st-cancel">
            <TriangleAlert aria-hidden className="mt-px size-4 shrink-0" />
            {error}
          </p>
        )}

        {conflict && <ConflictNotice {...conflict} />}

        <p className="mt-3.5 flex items-center gap-2.5 rounded-lg bg-green-tint px-3.5 py-2.75 text-xs text-green-d">
          <Info aria-hidden className="size-4 shrink-0" />
          O turno padrão nunca cria horário em dia não autorizado pelo Administrador.
        </p>
      </div>
    </section>
  )
}

/** 409: agendamentos futuros que ficariam fora das novas faixas. */
function ConflictNotice({ message, appointments }: { message: string; appointments: ShiftConflictAppointment[] }) {
  const shown = appointments.slice(0, CONFLICTS_SHOWN)
  const hidden = appointments.length - shown.length

  return (
    <div role="alert" className="mt-3.5 flex flex-col gap-2.5 rounded-lg border border-st-cancel-border bg-st-cancel-bg px-3.5 py-3 text-[12.5px] text-st-cancel">
      <p className="flex items-start gap-2.5 font-medium">
        <TriangleAlert aria-hidden className="mt-px size-4 shrink-0" />
        {message}
      </p>
      {shown.length > 0 && (
        <ul className="flex flex-col gap-1 pl-6.5 text-ink">
          {shown.map((appointment) => (
            <li key={appointment.id}>
              <strong className="font-semibold">
                {formatDay(appointment.date)} às {appointment.startTime}
              </strong>{" "}
              · {appointment.customer?.name} · {appointment.service?.name} · com {appointment.professional?.name}
            </li>
          ))}
          {hidden > 0 && <li className="text-subtle">e mais {hidden}.</li>}
        </ul>
      )}
    </div>
  )
}

export { DefaultShiftEditor }
