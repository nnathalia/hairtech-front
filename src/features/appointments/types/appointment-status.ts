/**
 * Estados do ciclo de vida de um agendamento (HairTech 1.0).
 *
 * - Confirmar é privativo de Administrador e Recepcionista.
 * - Somente um agendamento confirmado pode ser iniciado.
 * - Concluído, Cancelado e Não compareceu são finais.
 */
export const APPOINTMENT_STATUSES = [
  "agendado",
  "confirmado",
  "em_andamento",
  "concluido",
  "cancelado",
  "nao_compareceu",
] as const

export type AppointmentStatus = (typeof APPOINTMENT_STATUSES)[number]

export const FINAL_APPOINTMENT_STATUSES: ReadonlySet<AppointmentStatus> = new Set([
  "concluido",
  "cancelado",
  "nao_compareceu",
])

export function isFinalAppointmentStatus(status: AppointmentStatus): boolean {
  return FINAL_APPOINTMENT_STATUSES.has(status)
}
