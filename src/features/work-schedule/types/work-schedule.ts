import type { WeekDay, WorkScheduleDay } from "@/features/users"
import type { ScheduleConflictAppointment, TimeRange } from "@/shared/utils/time-ranges"

/** Uma linha da semana (telas 09 e 29): `day` é `null` nos dias não autorizados (folga). */
export type WeekRow = { dayOfWeek: WeekDay; label: string; day: WorkScheduleDay | null }

/**
 * Rascunho das faixas de um dia na Minha Jornada:
 * - `null`: o dia segue o turno padrão;
 * - lista: faixas próprias do profissional (vazia = volta ao turno padrão ao salvar).
 */
export type DayDraft = TimeRange[] | null

/** Faixas de um dia a enviar para `PUT /professionals/me/work-schedule/:dia`. */
export type WorkDayChange = { dayOfWeek: WeekDay; timeRanges: TimeRange[] }

/**
 * Resultado de `saveMyWorkScheduleAction`. Os dias são salvos um a um, então
 * `saved` traz os que a API já aceitou, mesmo quando um dia seguinte falha.
 */
export type SaveWorkScheduleResult =
  | { status: "success"; saved: WorkScheduleDay[] }
  | {
      status: "conflict"
      saved: WorkScheduleDay[]
      /** Dia recusado, ex.: "Segunda". */
      dayLabel: string
      message: string
      appointments: ScheduleConflictAppointment[]
    }
  | { status: "error"; saved: WorkScheduleDay[]; message: string }
