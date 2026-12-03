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

/** Faixa de horário (HH:MM). */
export type TimeRange = { startTime: string; endTime: string }

/** Um dia da jornada de trabalho do profissional. */
export type WorkScheduleDay = {
  dayOfWeek: WeekDay
  dayName: string
  dayShortName: string
  /** Faixas do turno padrão do estabelecimento. */
  defaultTimeRanges: TimeRange[]
  /** `true` quando o profissional tem faixas próprias no dia. */
  customHours: boolean
  /** Faixas que valem no dia (as próprias ou, sem elas, as do turno padrão). */
  timeRanges: TimeRange[]
  startTime: string
  endTime: string
}

/** Perfil profissional, presente apenas quando `role` é `PROFESSIONAL`. */
export type ProfessionalProfile = {
  /** ID do profissional (diferente do ID do usuário); usado nos filtros de agendamento. */
  id: string
  specialties: UserSpecialty[]
  workDays: WeekDay[]
  workSchedule: WorkScheduleDay[]
}

/** Usuário como devolvido por `GET /users`. */
export type User = {
  id: string
  name: string
  email: string
  role: UserRole
  active: boolean
  /** `true` enquanto o usuário não definiu a própria senha (link de primeiro acesso pendente). */
  firstAccessPending: boolean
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
}

export type UserFormField = "name" | "email" | "role" | "specialtyIds" | "workDays"

export type UserFormErrors = Partial<Record<UserFormField, string>>

/** Resultado de `saveUserAction`. */
export type SaveUserResult =
  | {
      status: "success"
      /** Link de primeiro acesso, só em desenvolvimento (a API também o envia por e-mail). */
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

/** Resultado de `resendFirstAccessLinkAction`. */
export type ResendFirstAccessLinkResult = { status: "success" } | { status: "error"; message: string }
