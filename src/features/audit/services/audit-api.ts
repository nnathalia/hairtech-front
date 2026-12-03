import "server-only"

import { apiFetch } from "@/features/auth"

import type { AuditFilters, AuditLogPage } from "../types/audit-log"
import { toApiQuery } from "../utils/audit-filters"

/**
 * RF30 — Uma página da auditoria, das ações mais novas para as mais antigas
 * (apenas Administrador). Filtros e período são aplicados pela API.
 */
export function listAuditLogs(filters: AuditFilters) {
  return apiFetch<AuditLogPage>(`audit-logs?${toApiQuery(filters)}`)
}
