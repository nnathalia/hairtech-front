import "server-only"

import { apiFetch, apiFetchCached } from "@/features/auth"

import type { DefaultShift, TimeRange } from "../types/default-shift"

/** RF18 — Faixas do turno padrão (apenas Administrador). Vazia enquanto não configurado. */
export function getDefaultShift() {
  return apiFetchCached<DefaultShift>("default-shift")
}

/**
 * RF18 — Substitui as faixas do turno padrão. Vale na hora para os dias de
 * jornada sem faixa própria; 409 se agendamentos futuros ficariam de fora.
 */
export function setDefaultShift(timeRanges: TimeRange[]) {
  return apiFetch<DefaultShift>("default-shift", { method: "PUT", body: { timeRanges } })
}
