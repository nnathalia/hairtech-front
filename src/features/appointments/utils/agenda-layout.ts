import type { AgendaProfessional, Appointment } from "../types/appointment"
import { toMinutes, weekdayOf } from "./agenda-date"

/** Expediente mostrado quando não há nada fora dele: das 08:00 às 18:00. */
const DEFAULT_START_HOUR = 8
const DEFAULT_END_HOUR = 18

/**
 * Horas da grade (início inclusivo, fim exclusivo): o expediente padrão,
 * ampliado para caber os agendamentos e as faixas dos profissionais nos dias mostrados.
 */
export function gridHours(
  appointments: readonly Appointment[],
  professionals: readonly AgendaProfessional[],
  dates: readonly string[]
) {
  let start = DEFAULT_START_HOUR * 60
  let end = DEFAULT_END_HOUR * 60

  for (const { startTime, endTime } of appointments) {
    start = Math.min(start, toMinutes(startTime))
    end = Math.max(end, toMinutes(endTime))
  }
  const weekdays = new Set(dates.map(weekdayOf))
  for (const professional of professionals) {
    for (const weekday of weekdays) {
      for (const range of professional.hours[weekday] ?? []) {
        start = Math.min(start, toMinutes(range.startTime))
        end = Math.max(end, toMinutes(range.endTime))
      }
    }
  }

  return { startHour: Math.floor(start / 60), endHour: Math.min(24, Math.ceil(end / 60)) }
}

export type PlacedAppointment = {
  appointment: Appointment
  /** Faixa ocupada entre os agendamentos que se sobrepõem (0, 1, …). */
  lane: number
  /** Quantas faixas o grupo de sobrepostos usa. */
  lanes: number
}

/**
 * Distribui os agendamentos de uma coluna lado a lado quando os horários se
 * sobrepõem (ex.: um cancelado e o novo agendamento no mesmo horário).
 */
export function placeAppointments(appointments: readonly Appointment[]): PlacedAppointment[] {
  const sorted = [...appointments].sort(
    (a, b) => toMinutes(a.startTime) - toMinutes(b.startTime) || toMinutes(a.endTime) - toMinutes(b.endTime)
  )

  const placed: PlacedAppointment[] = []
  let group: PlacedAppointment[] = []
  /** Fim de cada faixa do grupo atual. */
  let laneEnds: number[] = []
  let groupEnd = -1

  const closeGroup = () => {
    for (const item of group) item.lanes = laneEnds.length
    group = []
    laneEnds = []
  }

  for (const appointment of sorted) {
    const start = toMinutes(appointment.startTime)
    const end = Math.max(toMinutes(appointment.endTime), start + 1)
    if (start >= groupEnd) closeGroup()

    let lane = laneEnds.findIndex((laneEnd) => laneEnd <= start)
    if (lane === -1) {
      lane = laneEnds.length
      laneEnds.push(end)
    } else {
      laneEnds[lane] = end
    }

    const item = { appointment, lane, lanes: 1 }
    group.push(item)
    placed.push(item)
    groupEnd = Math.max(groupEnd, end)
  }
  closeGroup()

  return placed
}
