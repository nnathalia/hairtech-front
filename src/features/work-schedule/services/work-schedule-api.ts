import "server-only"

import { apiFetch, apiFetchCached } from "@/features/auth"
import type { WeekDay, WorkScheduleDay } from "@/features/users"
import type { TimeRange } from "@/shared/utils/time-ranges"

/**
 * RF17 — Jornada do profissional logado: os dias autorizados pelo
 * Administrador, cada um com as faixas que valem (as próprias ou o turno
 * padrão). Apenas profissionais.
 */
export function getMyWorkSchedule() {
  return apiFetchCached<WorkScheduleDay[]>("professionals/me/work-schedule")
}

/**
 * RF17 — Substitui as faixas de um dia autorizado. Lista vazia faz o dia
 * voltar ao turno padrão; 409 se agendamentos futuros ficariam de fora.
 */
export function setMyWorkDay(dayOfWeek: WeekDay, timeRanges: TimeRange[]) {
  return apiFetch<WorkScheduleDay>(`professionals/me/work-schedule/${encodeURIComponent(dayOfWeek)}`, {
    method: "PUT",
    body: { timeRanges },
  })
}
