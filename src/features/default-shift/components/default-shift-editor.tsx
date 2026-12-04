"use client"

import * as React from "react"
import { Check, Info, LoaderCircle, TriangleAlert } from "lucide-react"

import { ScheduleConflictNotice } from "@/shared/components/schedule-conflict-notice"
import { TimeRangeListEditor } from "@/shared/components/time-range-list-editor"
import { Button } from "@/shared/components/ui/button"
import { useToast } from "@/shared/components/ui/toast"
import {
  sameRanges,
  sortRanges,
  validateRanges,
  type ScheduleConflictAppointment,
  type TimeRange,
} from "@/shared/utils/time-ranges"

import { saveDefaultShiftAction } from "../actions/default-shift-actions"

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
  const [conflict, setConflict] = React.useState<{ message: string; appointments: ScheduleConflictAppointment[] } | null>(null)
  const [pending, startTransition] = React.useTransition()

  const dirty = !sameRanges(ranges, saved)

  function update(next: TimeRange[]) {
    setRanges(next)
    setError(null)
    setConflict(null)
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
          <TimeRangeListEditor
            ranges={ranges}
            onChange={update}
            labelledBy="ranges-label"
            empty="Nenhuma faixa cadastrada. Adicione a primeira."
          />
        </div>

        {error && (
          <p role="alert" className="mt-3.5 flex items-start gap-2.5 rounded-lg border border-st-cancel-border bg-st-cancel-bg px-3.5 py-2.75 text-[12.5px] text-st-cancel">
            <TriangleAlert aria-hidden className="mt-px size-4 shrink-0" />
            {error}
          </p>
        )}

        {conflict && <ScheduleConflictNotice {...conflict} />}

        <p className="mt-3.5 flex items-center gap-2.5 rounded-lg bg-green-tint px-3.5 py-2.75 text-xs text-green-d">
          <Info aria-hidden className="size-4 shrink-0" />
          O turno padrão nunca cria horário em dia não autorizado pelo Administrador.
        </p>
      </div>
    </section>
  )
}

export { DefaultShiftEditor }
