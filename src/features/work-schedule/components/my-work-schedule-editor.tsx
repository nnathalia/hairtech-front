"use client"

import * as React from "react"
import { Check, LoaderCircle, TriangleAlert } from "lucide-react"

import type { WeekDay, WorkScheduleDay } from "@/features/users"
import { ScheduleConflictNotice } from "@/shared/components/schedule-conflict-notice"
import { TimeRangeListEditor } from "@/shared/components/time-range-list-editor"
import { Button } from "@/shared/components/ui/button"
import { useToast } from "@/shared/components/ui/toast"
import { formatRange, sortRanges, type ScheduleConflictAppointment } from "@/shared/utils/time-ranges"

import { saveMyWorkScheduleAction } from "../actions/work-schedule-actions"
import type { DayDraft } from "../types/work-schedule"
import { buildWeek, changedDays, initialDraft, mergeSavedDays } from "../utils/week"
import { DefaultShiftTag, ScheduleCardHeader, ScheduleNote, ScheduleRow } from "./schedule-parts"

type Drafts = Partial<Record<WeekDay, DayDraft>>

function draftsFor(schedule: readonly WorkScheduleDay[]): Drafts {
  return Object.fromEntries(schedule.map((day) => [day.dayOfWeek, initialDraft(day)]))
}

type MyWorkScheduleEditorProps = {
  /** Nome do profissional logado. */
  name: string
  /** Dias autorizados, como a API devolve. */
  initialSchedule: WorkScheduleDay[]
}

/** Tela 29 · Minha Jornada de Trabalho — RF17 (apenas Profissional). */
function MyWorkScheduleEditor({ name, initialSchedule }: MyWorkScheduleEditorProps) {
  const toast = useToast()
  const [schedule, setSchedule] = React.useState(initialSchedule)
  const [drafts, setDrafts] = React.useState(() => draftsFor(initialSchedule))
  const [error, setError] = React.useState<string | null>(null)
  const [conflict, setConflict] = React.useState<{ message: string; appointments: ScheduleConflictAppointment[] } | null>(null)
  const [pending, startTransition] = React.useTransition()

  const changes = changedDays(schedule, drafts)

  function update(dayOfWeek: WeekDay, draft: DayDraft) {
    setDrafts((current) => ({ ...current, [dayOfWeek]: draft }))
    setError(null)
    setConflict(null)
  }

  /** Aplica os dias aceitos pela API, sem perder o rascunho dos demais. */
  function applySaved(saved: WorkScheduleDay[]) {
    if (saved.length === 0) return
    setSchedule((current) => mergeSavedDays(current, saved))
    setDrafts((current) => ({ ...current, ...draftsFor(saved) }))
  }

  function save() {
    startTransition(async () => {
      const result = await saveMyWorkScheduleAction(changes)
      applySaved(result.saved)
      if (result.status === "conflict") {
        setConflict({ message: `${result.dayLabel}: ${result.message}`, appointments: result.appointments })
        return
      }
      if (result.status === "error") {
        setError(result.message)
        return
      }
      toast.success({
        title: "Jornada salva",
        description: "As novas faixas já valem para os próximos agendamentos.",
      })
    })
  }

  return (
    <section
      aria-labelledby="my-schedule-title"
      className="flex w-full flex-col overflow-hidden rounded-lg border border-border bg-surface"
    >
      <ScheduleCardHeader
        id="my-schedule-title"
        name={name}
        action={
          <Button size="sm" onClick={save} disabled={changes.length === 0 || pending}>
            {pending ? <LoaderCircle aria-hidden className="animate-spin" /> : <Check aria-hidden />}
            Salvar jornada
          </Button>
        }
      />

      <div className="flex flex-col px-4 pb-4">
        <div className="flex flex-col">
          {buildWeek(schedule).map(({ dayOfWeek, label, day }) => {
            const labelId = `edit-${dayOfWeek}`
            const draft = drafts[dayOfWeek] ?? null
            const followsDefault = draft === null
            const defaults = day ? sortRanges(day.defaultTimeRanges) : []

            return (
              <ScheduleRow key={dayOfWeek} label={label} labelId={labelId} off={!day}>
                {day && (
                  <div className="flex min-w-0 flex-1 flex-wrap items-center gap-2">
                    <TimeRangeListEditor
                      // Sem faixas próprias, o dia mostra o turno padrão; editar cria as faixas próprias.
                      ranges={followsDefault ? defaults : draft}
                      // Tirar todas as faixas de um dia que já segue o turno padrão não muda nada.
                      onChange={(next) => update(dayOfWeek, next.length === 0 && !day.customHours ? null : next)}
                      labelledBy={labelId}
                      context={`de ${label.toLowerCase()}`}
                      empty={
                        defaults.length > 0
                          ? `Sem faixas próprias: ao salvar, o dia volta ao turno padrão (${defaults.map(formatRange).join(", ")}).`
                          : "Sem faixas próprias. Adicione a primeira."
                      }
                    />
                    {followsDefault && defaults.length > 0 && <DefaultShiftTag />}
                  </div>
                )}
              </ScheduleRow>
            )
          })}
        </div>

        {error && (
          <p
            role="alert"
            className="mt-3.5 flex items-start gap-2.5 rounded-lg border border-st-cancel-border bg-st-cancel-bg px-3.5 py-2.75 text-[12.5px] text-st-cancel"
          >
            <TriangleAlert aria-hidden className="mt-px size-4 shrink-0" />
            {error}
          </p>
        )}

        {conflict && <ScheduleConflictNotice {...conflict} showProfessional={false} />}

        <ScheduleNote>
          Os dias autorizados são definidos pelo Administrador e não podem ser alterados aqui. As faixas de horário não
          podem se sobrepor; dias sem faixa cadastrada usam o turno padrão.
        </ScheduleNote>
      </div>
    </section>
  )
}

export { MyWorkScheduleEditor }
