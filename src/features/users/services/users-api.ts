import "server-only"

import { apiFetch, apiFetchCached, type UserRole } from "@/features/auth"

import type { FutureAppointmentsSummary, User, UserSpecialty, WeekDay } from "../types/user"
import {
  addDays,
  nowInTimeZone,
  upcomingAppointments,
  type AppointmentSlot,
} from "../utils/future-appointments"
import type { UserUpdatePayload } from "../utils/user-form"

type UserListResponse = {
  data: User[]
  meta: { page: number; limit: number; total: number; totalPages: number }
}

/** Máximo por página aceito pela API. */
const USERS_PAGE_SIZE = 100

/**
 * RF05 — Lista todos os usuários (apenas Administrador). A API pagina
 * (`GET /users?page&limit`); a tela busca, filtra e conta tudo no navegador,
 * então juntamos as páginas aqui.
 */
export async function listUsers(): Promise<User[]> {
  const fetchPage = (page: number) =>
    apiFetchCached<UserListResponse>(`users?${new URLSearchParams({ page: String(page), limit: String(USERS_PAGE_SIZE) })}`)

  const first = await fetchPage(1)
  if (first.meta.totalPages <= 1) return first.data

  const rest = await Promise.all(
    Array.from({ length: first.meta.totalPages - 1 }, (_, index) => fetchPage(index + 2))
  )
  return [first.data, ...rest.map((page) => page.data)].flat()
}

export type CreateUserInput = {
  name: string
  email: string
  role: UserRole
  /** Obrigatório para o perfil Profissional; os dias seguem o turno padrão do estabelecimento. */
  professional?: { specialtyIds: string[]; workDays: WeekDay[] }
}

/**
 * RF05 — Cria o usuário. A API envia o link de primeiro acesso por e-mail e,
 * só em desenvolvimento, também devolve o token.
 */
export function createUser(input: CreateUserInput) {
  return apiFetch<{ user: User; firstAccessToken?: string }>("users", {
    method: "POST",
    body: input,
  })
}

/** Edita só os campos enviados, inclusive o perfil de acesso (RN31). */
export function updateUser(id: string, input: UserUpdatePayload) {
  return apiFetch<User>(`users/${encodeURIComponent(id)}`, { method: "PATCH", body: input })
}

/** Especialidades para o cadastro de profissionais (ordem alfabética). */
export async function listSpecialties(): Promise<UserSpecialty[]> {
  const { data } = await apiFetchCached<{ data: UserSpecialty[] }>("specialties?limit=100")
  return data.map(({ id, name }) => ({ id, name }))
}

/** RF06 — Inativa (`false`) ou reativa (`true`) um usuário. */
export function setUserActive(id: string, active: boolean) {
  return apiFetch<User>(`users/${encodeURIComponent(id)}`, {
    method: "PATCH",
    body: { active },
  })
}

/**
 * Gera um novo link de primeiro acesso (24 h) e o envia por e-mail; o anterior
 * deixa de valer. Só para usuários ativos que ainda não definiram a senha.
 */
export function resendFirstAccessLink(id: string) {
  return apiFetch<void>(`users/${encodeURIComponent(id)}/first-access-link`, { method: "POST" })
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
