import type { WeekDay, WorkScheduleDay } from "@/features/users"
// Import direto: usado por componentes cliente, e o index de usuários carrega módulos server-only.
import { WEEK_DAYS } from "@/features/users/types/user"
import { sameRanges, sortRanges, type TimeRange } from "@/shared/utils/time-ranges"

import type { DayDraft, WeekRow, WorkDayChange } from "../types/work-schedule"

/** Nomes dos dias como no protótipo (sem "-feira"). */
export const DAY_LABELS: Record<WeekDay, string> = {
  MONDAY: "Segunda",
  TUESDAY: "Terça",
  WEDNESDAY: "Quarta",
  THURSDAY: "Quinta",
  FRIDAY: "Sexta",
  SATURDAY: "Sábado",
  SUNDAY: "Domingo",
}

export function isWeekDay(value: unknown): value is WeekDay {
  return typeof value === "string" && (WEEK_DAYS as readonly string[]).includes(value)
}

/** A semana inteira, de segunda a domingo; os dias não autorizados ficam como folga. */
export function buildWeek(schedule: readonly WorkScheduleDay[]): WeekRow[] {
  const byDay = new Map(schedule.map((day) => [day.dayOfWeek, day]))
  return WEEK_DAYS.map((dayOfWeek) => ({
    dayOfWeek,
    label: DAY_LABELS[dayOfWeek],
    day: byDay.get(dayOfWeek) ?? null,
  }))
}

/** Rascunho inicial: as faixas próprias, ou `null` quando o dia segue o turno padrão. */
export function initialDraft(day: WorkScheduleDay): DayDraft {
  return day.customHours ? sortRanges(day.timeRanges) : null
}

/** Faixas a enviar para a API: lista vazia faz o dia voltar ao turno padrão. */
export function draftPayload(draft: DayDraft): TimeRange[] {
  return draft ? sortRanges(draft) : []
}

/** O rascunho muda o que está salvo? (`null` e lista vazia dão no mesmo: turno padrão.) */
export function isDayDirty(day: WorkScheduleDay, draft: DayDraft) {
  const saved = day.customHours ? day.timeRanges : []
  return !sameRanges(saved, draftPayload(draft))
}

/** Dias alterados, na ordem da semana, prontos para salvar. */
export function changedDays(
  schedule: readonly WorkScheduleDay[],
  drafts: Partial<Record<WeekDay, DayDraft>>
): WorkDayChange[] {
  return schedule
    .filter((day) => day.dayOfWeek in drafts && isDayDirty(day, drafts[day.dayOfWeek] ?? null))
    .map((day) => ({ dayOfWeek: day.dayOfWeek, timeRanges: draftPayload(drafts[day.dayOfWeek] ?? null) }))
}

/** Substitui na jornada os dias devolvidos pela API depois de salvar. */
export function mergeSavedDays(
  schedule: readonly WorkScheduleDay[],
  saved: readonly WorkScheduleDay[]
): WorkScheduleDay[] {
  const byDay = new Map(saved.map((day) => [day.dayOfWeek, day]))
  return schedule.map((day) => byDay.get(day.dayOfWeek) ?? day)
}
