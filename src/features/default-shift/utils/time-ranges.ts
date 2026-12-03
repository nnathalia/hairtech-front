import type { ShiftConflictAppointment, TimeRange } from "../types/default-shift"

/** Mesmo limite da API (`MAX_TIME_RANGES`). */
export const MAX_TIME_RANGES = 10

const TIME_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/

/** "HH:MM" válido em 24 horas ("24:00" e "8:00" não passam, como na API). */
export function isTimeOfDay(value: string) {
  return TIME_PATTERN.test(value)
}

/** "09:00 – 12:00". */
export function formatRange({ startTime, endTime }: TimeRange) {
  return `${startTime} – ${endTime}`
}

/** Faixas em ordem de início. */
export function sortRanges(ranges: readonly TimeRange[]) {
  return [...ranges].sort((a, b) => a.startTime.localeCompare(b.startTime))
}

export function sameRanges(a: readonly TimeRange[], b: readonly TimeRange[]) {
  const left = sortRanges(a)
  const right = sortRanges(b)
  return (
    left.length === right.length &&
    left.every((range, index) => range.startTime === right[index].startTime && range.endTime === right[index].endTime)
  )
}

/** Problema de uma faixa sozinha, ou `null`. */
export function validateRange({ startTime, endTime }: TimeRange): string | null {
  if (!isTimeOfDay(startTime) || !isTimeOfDay(endTime)) return "Informe início e fim no formato HH:MM."
  if (endTime <= startTime) return "O fim deve ser depois do início."
  return null
}

/**
 * Confere a lista inteira com as regras da API: de 1 a 10 faixas, cada uma
 * válida e sem sobreposição (uma pode começar quando a anterior termina).
 * Devolve a mensagem do primeiro problema, ou `null`.
 */
export function validateRanges(ranges: readonly TimeRange[]): string | null {
  if (ranges.length === 0) return "Adicione ao menos uma faixa de horário."
  if (ranges.length > MAX_TIME_RANGES) return `Use no máximo ${MAX_TIME_RANGES} faixas de horário.`

  for (const range of ranges) {
    const problem = validateRange(range)
    if (problem) return `${formatRange(range)}: ${problem}`
  }

  const sorted = sortRanges(ranges)
  for (let index = 1; index < sorted.length; index++) {
    const previous = sorted[index - 1]
    const current = sorted[index]
    if (current.startTime < previous.endTime) {
      return `As faixas ${formatRange(previous)} e ${formatRange(current)} se sobrepõem.`
    }
  }
  return null
}

/** Lê com segurança a lista de agendamentos do corpo de um 409. */
export function parseConflictAppointments(body: unknown): ShiftConflictAppointment[] {
  if (!body || typeof body !== "object" || !("appointments" in body)) return []
  const { appointments } = body as { appointments: unknown }
  if (!Array.isArray(appointments)) return []
  return appointments.filter(
    (item): item is ShiftConflictAppointment =>
      !!item &&
      typeof item === "object" &&
      typeof (item as ShiftConflictAppointment).id === "string" &&
      typeof (item as ShiftConflictAppointment).date === "string" &&
      typeof (item as ShiftConflictAppointment).startTime === "string"
  )
}

/** "2026-12-07" → "07/12/2026". */
export function formatDay(date: string) {
  const [year, month, day] = date.split("-")
  return `${day}/${month}/${year}`
}
