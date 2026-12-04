import type { AvailableSlot } from "../types/appointment"
import { addDays, toMinutes, weekdayOf } from "./agenda-date"

/** Limite de observações aceito pela API. */
export const NOTES_MAX_LENGTH = 1000

/** Quantos dias o seletor de data mostra de uma vez (telas 19 e 20c). */
export const BOOKING_DAYS_SHOWN = 5

/** Até onde o seletor procura dias de atendimento. */
const BOOKING_SEARCH_LIMIT = 60

/** Sem profissional escolhido: de segunda a sábado. */
const DEFAULT_WORK_DAYS = [1, 2, 3, 4, 5, 6]

/**
 * Os próximos dias de atendimento a partir de `from` (inclusive): só os dias
 * da semana em que o profissional atende.
 */
export function bookingDays(from: string, workDays: readonly number[], count = BOOKING_DAYS_SHOWN) {
  const allowed = new Set(workDays.length > 0 ? workDays : DEFAULT_WORK_DAYS)
  const days: string[] = []
  for (let offset = 0; offset < BOOKING_SEARCH_LIMIT && days.length < count; offset++) {
    const date = addDays(from, offset)
    if (allowed.has(weekdayOf(date))) days.push(date)
  }
  return days
}

/** Dia de atendimento anterior a `date` (para voltar uma página no seletor); `null` se não houver até `min`. */
export function previousBookingDays(date: string, workDays: readonly number[], min: string, count = BOOKING_DAYS_SHOWN) {
  const allowed = new Set(workDays.length > 0 ? workDays : DEFAULT_WORK_DAYS)
  const days: string[] = []
  for (let offset = 1; offset <= BOOKING_SEARCH_LIMIT && days.length < count; offset++) {
    const candidate = addDays(date, -offset)
    if (candidate < min) break
    if (allowed.has(weekdayOf(candidate))) days.push(candidate)
  }
  return days.at(-1) ?? null
}

/** Horários separados em Manhã (antes das 12:00) e Tarde. */
export function groupSlots(slots: readonly AvailableSlot[]) {
  const morning = slots.filter((slot) => toMinutes(slot.startTime) < 12 * 60)
  const afternoon = slots.filter((slot) => toMinutes(slot.startTime) >= 12 * 60)
  return [
    { label: "Manhã", slots: morning },
    { label: "Tarde", slots: afternoon },
  ].filter((group) => group.slots.length > 0)
}

/** Término de um atendimento que começa em `startTime` e dura `durationMinutes`. */
export function endTimeOf(startTime: string, durationMinutes: number) {
  const end = toMinutes(startTime) + durationMinutes
  return `${String(Math.floor(end / 60)).padStart(2, "0")}:${String(end % 60).padStart(2, "0")}`
}
