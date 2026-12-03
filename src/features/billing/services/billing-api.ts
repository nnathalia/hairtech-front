import "server-only"

import { apiFetch, apiFetchFile } from "@/features/auth"

import type { Billing, BillingPeriod } from "../types/billing"
import { toApiQuery } from "../utils/billing-period"

/** RF25 — Faturamento do período sobre os atendimentos concluídos (apenas Administrador). */
export function getBilling(period: BillingPeriod) {
  return apiFetch<Billing>(`billing?${toApiQuery(period)}`)
}

/**
 * RF26 — Relatório de faturamento em PDF (A4), com os mesmos valores da
 * consulta. A API registra a emissão na auditoria a cada chamada.
 */
export function getBillingReport(period: BillingPeriod) {
  return apiFetchFile(`billing/report?${toApiQuery(period)}`)
}
