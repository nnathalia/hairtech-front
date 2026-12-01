import "server-only"

import { apiFetch, type UserRole } from "@/features/auth"

import type {
  DefaultShift,
  FutureAppointmentsSummary,
  User,
  UserSpecialty,
  WeekDay,
} from "../types/user"
import {
  addDays,
  nowInTimeZone,
  upcomingAppointments,
  type AppointmentSlot,
} from "../utils/future-appointments"
import type { UserUpdatePayload } from "../utils/user-form"

/** RF05 — Lista todos os usuários (apenas Administrador). */
export function listUsers() {
  return apiFetch<User[]>("users")
}

type ProfessionalInput = { specialtyIds: string[]; workDays: WeekDay[]; defaultShiftId: string }

export type CreateUserInput = {
  name: string
  email: string
  role: UserRole
  professional?: ProfessionalInput
}

/** RF05 — Cria o usuário; em desenvolvimento a API devolve o token de primeiro acesso. */
export function createUser(input: CreateUserInput) {
  return apiFetch<{ user: User; firstAccessToken?: string }>("users", {
    method: "POST",
    body: input,
  })
}

/** Edita só os campos enviados. O perfil (role) não pode ser trocado pela API. */
export function updateUser(id: string, input: UserUpdatePayload) {
  return apiFetch<User>(`users/${encodeURIComponent(id)}`, { method: "PATCH", body: input })
}

/** Especialidades para o cadastro de profissionais (ordem alfabética). */
export async function listSpecialties(): Promise<UserSpecialty[]> {
  const { data } = await apiFetch<{ data: UserSpecialty[] }>("specialties?limit=100")
  return data.map(({ id, name }) => ({ id, name }))
}

/** Turnos padrão do estabelecimento (por horário de início). */
export function listDefaultShifts() {
  return apiFetch<DefaultShift[]>("default-shifts")
}

/** RF06 — Inativa (`false`) ou reativa (`true`) um usuário. */
export function setUserActive(id: string, active: boolean) {
  return apiFetch<User>(`users/${encodeURIComponent(id)}`, {
    method: "PATCH",
    body: { active },
  })
}

/** Fuso do estabelecimento: o mesmo `APP_TIME_ZONE` da API (padrão: São Paulo). */
function establishmentTimeZone() {
  return process.env.APP_TIME_ZONE || "America/Sao_Paulo"
}

/**
 * Explica o bloqueio da tela 04c. O total vem da própria API (mensagem do
 * 409, `apiTotal`); aqui buscamos só o próximo atendimento. A lista da API
 * já vem por data e horário, então a primeira página basta. Começa em ontem
 * para incluir um atendimento em andamento que atravessou a meia-noite.
 */
export async function getFutureAppointments(
  professionalId: string,
  apiTotal: number | null
): Promise<FutureAppointmentsSummary> {
  const now = nowInTimeZone(establishmentTimeZone())
  const query = new URLSearchParams({
    professionalId,
    dateFrom: addDays(now.date, -1),
    limit: "100",
  })
  const { data } = await apiFetch<{ data: AppointmentSlot[] }>(`appointments?${query}`)

  const upcoming = upcomingAppointments(data, now)
  const [next] = upcoming
  return {
    total: apiTotal ?? upcoming.length,
    next: next ? { date: next.date, startTime: next.startTime.slice(0, 5) } : null,
    today: now.date,
  }
}
