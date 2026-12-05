import type { UserRole } from "@/features/auth"
import { APP_TIME_ZONE } from "@/shared/utils/time-zone"

import type { AuditFilters } from "../types/audit-log"

/**
 * Os filtros da auditoria ficam na URL (`/auditoria?modulo=Clientes&inicio=…`):
 * a API filtra e pagina, e o link pode ser compartilhado ou recarregado.
 */
export const AUDIT_PARAMS = {
  module: "modulo",
  userId: "usuario",
  role: "perfil",
  action: "acao",
  targetId: "registro",
  dateFrom: "inicio",
  dateTo: "fim",
  page: "pagina",
} as const satisfies Record<keyof AuditFilters, string>

/** Registros por página (a API aceita até 100). */
export const AUDIT_PAGE_SIZE = 50

/** Fuso do estabelecimento (`NEXT_PUBLIC_APP_TIME_ZONE`, o mesmo da API). */
export const AUDIT_TIME_ZONE = APP_TIME_ZONE

const ROLES: readonly UserRole[] = ["ADMIN", "RECEPTIONIST", "PROFESSIONAL"]
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/
const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

type SearchParams = Record<string, string | string[] | undefined>

function first(value: string | string[] | undefined) {
  return (Array.isArray(value) ? value[0] : value)?.trim() ?? ""
}

/** "2026-02-30" não passa: a data precisa existir no calendário. */
export function isCalendarDate(value: string) {
  if (!DATE_PATTERN.test(value)) return false
  const date = new Date(`${value}T00:00:00Z`)
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value)
}

/** Dia de hoje (AAAA-MM-DD) no fuso do estabelecimento. */
export function todayInTimeZone(now = new Date(), timeZone = AUDIT_TIME_ZONE) {
  // en-CA formata como AAAA-MM-DD.
  return new Intl.DateTimeFormat("en-CA", { timeZone, year: "numeric", month: "2-digit", day: "2-digit" }).format(now)
}

/** Período padrão: do dia 1º do mês até hoje. */
export function defaultPeriod(today: string) {
  return { dateFrom: `${today.slice(0, 8)}01`, dateTo: today }
}

/**
 * Lê os filtros da URL. Valores inválidos voltam ao padrão em vez de virar
 * erro da API; um período invertido é desfeito trocando as pontas.
 */
export function parseAuditFilters(params: SearchParams, today: string): AuditFilters {
  const period = defaultPeriod(today)
  const role = first(params[AUDIT_PARAMS.role]) as UserRole
  const userId = first(params[AUDIT_PARAMS.userId])
  const targetId = first(params[AUDIT_PARAMS.targetId])
  const page = Number(first(params[AUDIT_PARAMS.page]))

  let dateFrom = first(params[AUDIT_PARAMS.dateFrom])
  let dateTo = first(params[AUDIT_PARAMS.dateTo])
  if (!isCalendarDate(dateFrom)) dateFrom = period.dateFrom
  if (!isCalendarDate(dateTo)) dateTo = period.dateTo
  if (dateFrom > dateTo) [dateFrom, dateTo] = [dateTo, dateFrom]

  return {
    module: first(params[AUDIT_PARAMS.module]).slice(0, 40) || "ALL",
    userId: UUID_PATTERN.test(userId) ? userId : "ALL",
    role: ROLES.includes(role) ? role : "ALL",
    action: first(params[AUDIT_PARAMS.action]).slice(0, 40) || "ALL",
    targetId: UUID_PATTERN.test(targetId) ? targetId.toLowerCase() : "ALL",
    dateFrom,
    dateTo,
    page: Number.isInteger(page) && page > 0 ? page : 1,
  }
}

/** Query de `GET /audit-logs` (sem os filtros em "Todos"). */
export function toApiQuery(filters: AuditFilters, limit = AUDIT_PAGE_SIZE) {
  const query = new URLSearchParams({
    page: String(filters.page),
    limit: String(limit),
    dateFrom: filters.dateFrom,
    dateTo: filters.dateTo,
  })
  if (filters.module !== "ALL") query.set("module", filters.module)
  if (filters.userId !== "ALL") query.set("userId", filters.userId)
  if (filters.role !== "ALL") query.set("role", filters.role)
  if (filters.action !== "ALL") query.set("action", filters.action)
  if (filters.targetId !== "ALL") query.set("targetId", filters.targetId)
  return query
}

/**
 * Endereço da tela com os filtros. Mudar um filtro volta para a página 1;
 * filtros em "Todos" e o período padrão ficam fora da URL.
 */
export function auditHref(filters: AuditFilters, today: string, changes: Partial<AuditFilters> = {}) {
  const next = { ...filters, page: 1, ...changes }
  const period = defaultPeriod(today)
  const query = new URLSearchParams()

  if (next.module !== "ALL") query.set(AUDIT_PARAMS.module, next.module)
  if (next.userId !== "ALL") query.set(AUDIT_PARAMS.userId, next.userId)
  if (next.role !== "ALL") query.set(AUDIT_PARAMS.role, next.role)
  if (next.action !== "ALL") query.set(AUDIT_PARAMS.action, next.action)
  if (next.targetId !== "ALL") query.set(AUDIT_PARAMS.targetId, next.targetId)
  if (next.dateFrom !== period.dateFrom) query.set(AUDIT_PARAMS.dateFrom, next.dateFrom)
  if (next.dateTo !== period.dateTo) query.set(AUDIT_PARAMS.dateTo, next.dateTo)
  if (next.page > 1) query.set(AUDIT_PARAMS.page, String(next.page))

  const search = query.toString()
  return search ? `/auditoria?${search}` : "/auditoria"
}
