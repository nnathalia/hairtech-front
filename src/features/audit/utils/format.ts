import { getRoleLabel } from "@/features/auth/utils/role-label"

import type { AuditLog } from "../types/audit-log"
import { AUDIT_TIME_ZONE } from "./audit-filters"

/** Partes de data e hora de um instante, no fuso do estabelecimento. */
function dateTimeParts(isoDateTime: string, timeZone: string) {
  const date = new Date(isoDateTime)
  if (Number.isNaN(date.getTime())) return null
  const parts = new Intl.DateTimeFormat("pt-BR", {
    timeZone,
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(date)
  const value = (type: Intl.DateTimeFormatPartTypes) => parts.find((part) => part.type === type)?.value ?? ""
  return {
    date: `${value("day")}/${value("month")}/${value("year")}`,
    time: `${value("hour")}:${value("minute")}`,
  }
}

/** "12/06/2026 14:05" (tabela). */
export function formatDateTime(isoDateTime: string, timeZone = AUDIT_TIME_ZONE) {
  const parts = dateTimeParts(isoDateTime, timeZone)
  return parts ? `${parts.date} ${parts.time}` : "—"
}

/** "12/06/2026 às 14:05" (detalhe do evento). */
export function formatDateTimeLong(isoDateTime: string, timeZone = AUDIT_TIME_ZONE) {
  const parts = dateTimeParts(isoDateTime, timeZone)
  return parts ? `${parts.date} às ${parts.time}` : "—"
}

/** "2026-06-01" → "01/06/2026" (filtros de período). */
export function formatDay(date: string) {
  const [year, month, day] = date.split("-")
  return `${day}/${month}/${year}`
}

/**
 * Ação feita pelo próprio sistema, sem ninguém por trás (ex.: a rotina que
 * passa agendamentos confirmados para Em andamento): a API grava sem usuário
 * algum. Usuário excluído ainda tem o nome; login com e-mail desconhecido, o e-mail.
 */
export function isSystemAuthor(user: AuditLog["user"]) {
  return !user.id && !user.name && !user.email
}

/**
 * Nome exibido para o autor. Sem usuário cadastrado (ex.: login com e-mail
 * desconhecido) mostra o e-mail digitado; ação automática, "Sistema".
 */
export function authorName(user: AuditLog["user"]) {
  if (isSystemAuthor(user)) return "Sistema"
  return user.name ?? user.email ?? "Usuário desconhecido"
}

/** "Administrador"; "Rotina automática" para o sistema; "Sem perfil" quando não havia usuário. */
export function authorRole(user: AuditLog["user"]) {
  if (user.role) return getRoleLabel(user.role)
  return isSystemAuthor(user) ? "Rotina automática" : "Sem perfil"
}

/** "1.284" — separador de milhar como no protótipo. */
export function formatCount(count: number) {
  return new Intl.NumberFormat("pt-BR").format(count)
}
