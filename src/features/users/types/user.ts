import type { UserRole } from "@/features/auth"

/** Especialidade vinculada a um profissional. */
export type UserSpecialty = { id: string; name: string }

export const WEEK_DAYS = [
  "MONDAY",
  "TUESDAY",
  "WEDNESDAY",
  "THURSDAY",
  "FRIDAY",
  "SATURDAY",
  "SUNDAY",
] as const

export type WeekDay = (typeof WEEK_DAYS)[number]

/** Turno padrão do estabelecimento (`GET /default-shifts`). */
export type DefaultShift = { id: string; name: string; startTime: string; endTime: string }

/** Perfil profissional, presente apenas quando `role` é `PROFESSIONAL`. */
export type ProfessionalProfile = {
  /** ID do profissional (diferente do ID do usuário); usado nos filtros de agendamento. */
  id: string
  specialties: UserSpecialty[]
  workDays: WeekDay[]
  workSchedule: { dayOfWeek: WeekDay; defaultShift: { id: string; name: string } | null }[]
}

/** Usuário como devolvido por `GET /users`. */
export type User = {
  id: string
  name: string
  email: string
  role: UserRole
  active: boolean
  professional: ProfessionalProfile | null
}

export type RoleFilter = "ALL" | UserRole
export type StatusFilter = "ALL" | "ACTIVE" | "INACTIVE"

/** Atendimentos que impedem inativar um profissional (RF06). */
export type FutureAppointmentsSummary = {
  total: number
  /** Data (AAAA-MM-DD) e hora (HH:MM) do próximo atendimento. */
  next: { date: string; startTime: string } | null
  /** Hoje (AAAA-MM-DD) no fuso do estabelecimento, para "hoje"/"amanhã". */
  today: string
}

/** Valores do modal de cadastro/edição (telas 05 · 06 · 06b). */
export type UserFormValues = {
  name: string
  email: string
  role: UserRole | null
  specialtyIds: string[]
  workDays: WeekDay[]
  defaultShiftId: string | null
}

export type UserFormField = "name" | "email" | "role" | "specialtyIds" | "workDays" | "defaultShiftId"

export type UserFormErrors = Partial<Record<UserFormField, string>>

/** Resultado de `saveUserAction`. */
export type SaveUserResult =
  | {
      status: "success"
      /** Link de primeiro acesso, só em desenvolvimento (a API ainda não envia e-mails). */
      devLink?: string
    }
  | { status: "error"; message?: string; fieldErrors?: UserFormErrors }

/**
 * Resultado de `toggleUserActiveAction`:
 * - `blocked`: profissional com atendimentos futuros (tela 04c).
 */
export type ToggleUserActiveResult =
  | { status: "success"; active: boolean }
  | { status: "blocked"; appointments: FutureAppointmentsSummary }
  | { status: "error"; message: string }
