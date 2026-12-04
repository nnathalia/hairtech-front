import type { AppointmentStatus } from "./appointment-status"

/** Status como a API devolve e recebe (`GET /appointments`, `PATCH /appointments/:id/status`). */
export const API_APPOINTMENT_STATUSES = [
  "SCHEDULED",
  "CONFIRMED",
  "IN_PROGRESS",
  "COMPLETED",
  "CANCELED",
  "NO_SHOW",
] as const

export type ApiAppointmentStatus = (typeof API_APPOINTMENT_STATUSES)[number]

/** Status da API → estado da interface. */
export const STATUS_FROM_API: Record<ApiAppointmentStatus, AppointmentStatus> = {
  SCHEDULED: "agendado",
  CONFIRMED: "confirmado",
  IN_PROGRESS: "em_andamento",
  COMPLETED: "concluido",
  CANCELED: "cancelado",
  NO_SHOW: "nao_compareceu",
}

/** Agendamento como a API devolve em todas as rotas de `/appointments`. */
export type Appointment = {
  id: string
  customer: { id: string; name: string; phone: string }
  service: { id: string; name: string }
  /** `id` é o do perfil profissional, não o do usuário. */
  professional: { id: string; name: string }
  /** AAAA-MM-DD. */
  date: string
  /** HH:MM. */
  startTime: string
  /** HH:MM (início + duração). */
  endTime: string
  durationMinutes: number
  /** Em reais, copiado do serviço no momento do agendamento. */
  price: number
  status: ApiAppointmentStatus
  notes: string | null
}

/** Horário candidato de `GET /appointments/available-slots`. */
export type AvailableSlot = { startTime: string; endTime: string; available: boolean }

export type AvailableSlots = {
  date: string
  durationMinutes: number
  /** `false` quando o profissional não atende neste dia da semana (listas vazias). */
  workDay: boolean
  timeRanges: { startTime: string; endTime: string }[]
  slots: AvailableSlot[]
}

/** Coluna da agenda diária e opção do filtro: um profissional. */
export type AgendaProfessional = {
  id: string
  name: string
  /** Especialidades (ids), para oferecer só quem pode fazer o serviço. */
  specialtyIds: string[]
  /** Dias de atendimento (0 = domingo … 6 = sábado). */
  workDays: number[]
  /** Faixas de cada dia de atendimento, pelo mesmo número do dia. */
  hours: Record<number, { startTime: string; endTime: string }[]>
}

/** Cliente no seletor do novo agendamento. */
export type AgendaCustomer = { id: string; name: string; phone: string }

/** Serviço ativo no seletor do novo agendamento. */
export type AgendaService = {
  id: string
  name: string
  specialtyId: string
  durationMinutes: number
  price: number
}

/** Como a agenda é vista: dia em colunas (tela 22), dia em linha do tempo (23) ou semana (24). */
export type AgendaView = "colunas" | "linha" | "semana"

/** Filtros da agenda, lidos da URL. */
export type AgendaFilters = {
  /** Dia em foco (AAAA-MM-DD); na semana, qualquer dia dela. */
  date: string
  view: AgendaView
  /** Perfil profissional filtrado; `"ALL"` para todos (só na visão diária). */
  professionalId: string
}

/** Resultado das Server Actions que alteram um agendamento. */
export type AppointmentActionResult =
  | { status: "success"; appointment: Appointment }
  | { status: "error"; message: string; field?: "slot" | "form" }
