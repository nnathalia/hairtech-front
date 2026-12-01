import type { FutureAppointmentsSummary } from "../types/user"
import { addDays } from "./future-appointments"

/**
 * Resumo dos atendimentos que bloqueiam a inativação:
 * "5 atendimentos futuros · próximo hoje às 15:30".
 */
export function formatFutureAppointments({ total, next, today }: FutureAppointmentsSummary): string {
  const count = `${total} ${total === 1 ? "atendimento futuro" : "atendimentos futuros"}`
  if (!next) return count

  let day: string
  if (next.date === today) day = "hoje"
  else if (next.date === addDays(today, 1)) day = "amanhã"
  else {
    const [, month, dayOfMonth] = next.date.split("-")
    day = `em ${dayOfMonth}/${month}`
  }

  return `${count} · próximo ${day} às ${next.startTime}`
}
