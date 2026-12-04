import type { UserSpecialty, WeekDay, WorkScheduleDay } from "@/features/users"

/**
 * Profissional como devolvido por `GET /professionals` (só ativos, em ordem
 * alfabética): o perfil profissional com o nome do usuário.
 */
export type Professional = {
  /** ID do profissional (diferente do ID do usuário). */
  id: string
  /** ID do usuário do profissional. */
  userId: string
  name: string
  /** Em ordem alfabética. */
  specialties: UserSpecialty[]
  /** Dias de atendimento autorizados pelo Administrador, de segunda a domingo. */
  workDays: WeekDay[]
  /** O horário de cada dia autorizado, na mesma ordem. */
  workSchedule: WorkScheduleDay[]
}
