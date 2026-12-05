import type { AgendaFilters, AgendaView } from "../types/appointment"
import { addDays, isCalendarDate, startOfWeek } from "./agenda-date"

/**
 * Os filtros da agenda ficam na URL (`/?dia=2026-06-12&visao=semana&profissional=…`):
 * o link pode ser compartilhado ou recarregado. `cliente` abre o novo
 * agendamento já com o cliente (vem do perfil do cliente, tela 14);
 * `agendamento` abre o detalhe de um agendamento do dia (vem da busca global).
 */
export const AGENDA_PARAMS = {
  date: "dia",
  view: "visao",
  professionalId: "profissional",
  customerId: "cliente",
  appointmentId: "agendamento",
} as const

const VIEWS: readonly AgendaView[] = ["colunas", "linha", "semana"]
/** Visão em que a agenda abre (página inicial sem `visao` na URL). */
export const DEFAULT_AGENDA_VIEW: AgendaView = "linha"
const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

type SearchParams = Record<string, string | string[] | undefined>

function first(value: string | string[] | undefined) {
  return (Array.isArray(value) ? value[0] : value)?.trim() ?? ""
}

/** Visão pedida na URL; inválida ou ausente volta à padrão. */
export function parseAgendaView(value: string | string[] | null | undefined): AgendaView {
  const view = first(value ?? undefined) as AgendaView
  return VIEWS.includes(view) ? view : DEFAULT_AGENDA_VIEW
}

/** Lê os filtros da URL; valores inválidos voltam ao padrão (hoje, linha do tempo, todos). */
export function parseAgendaFilters(params: SearchParams, today: string): AgendaFilters {
  const date = first(params[AGENDA_PARAMS.date])
  const professionalId = first(params[AGENDA_PARAMS.professionalId])

  return {
    date: isCalendarDate(date) ? date : today,
    view: parseAgendaView(params[AGENDA_PARAMS.view]),
    professionalId: UUID_PATTERN.test(professionalId) ? professionalId.toLowerCase() : "ALL",
  }
}

/** Cliente pedido na URL para o novo agendamento; `null` sem um id válido. */
export function parseCustomerParam(params: SearchParams) {
  const id = first(params[AGENDA_PARAMS.customerId])
  return UUID_PATTERN.test(id) ? id.toLowerCase() : null
}

/** Agendamento pedido na URL para abrir o detalhe; `null` sem um id válido. */
export function parseAppointmentParam(params: SearchParams) {
  const id = first(params[AGENDA_PARAMS.appointmentId])
  return UUID_PATTERN.test(id) ? id.toLowerCase() : null
}

/** Agenda no dia do agendamento, já com o detalhe dele aberto. */
export function appointmentHref(appointment: { id: string; date: string }) {
  const query = new URLSearchParams({
    [AGENDA_PARAMS.date]: appointment.date,
    [AGENDA_PARAMS.appointmentId]: appointment.id,
  })
  return `/?${query}`
}

/** Endereço da agenda com os filtros; os valores padrão ficam fora da URL. */
export function agendaHref(filters: AgendaFilters, today: string, changes: Partial<AgendaFilters> = {}) {
  const next = { ...filters, ...changes }
  const query = new URLSearchParams()

  if (next.date !== today) query.set(AGENDA_PARAMS.date, next.date)
  if (next.view !== DEFAULT_AGENDA_VIEW) query.set(AGENDA_PARAMS.view, next.view)
  if (next.professionalId !== "ALL") query.set(AGENDA_PARAMS.professionalId, next.professionalId)

  const search = query.toString()
  return search ? `/?${search}` : "/"
}

/** Período consultado na API: o dia, ou a semana inteira (segunda a domingo). */
export function agendaPeriod(filters: AgendaFilters) {
  if (filters.view !== "semana") return { dateFrom: filters.date, dateTo: filters.date }
  const monday = startOfWeek(filters.date)
  return { dateFrom: monday, dateTo: addDays(monday, 6) }
}

/** Dia ao avançar ou voltar: um dia, ou uma semana na visão semanal. */
export function shiftDate(filters: AgendaFilters, direction: 1 | -1) {
  return addDays(filters.date, direction * (filters.view === "semana" ? 7 : 1))
}
