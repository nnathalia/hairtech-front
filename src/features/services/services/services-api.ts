import "server-only"

import { apiFetch, apiFetchCached } from "@/features/auth"

import type { Service } from "../types/service"
import type { ServiceCreatePayload, ServiceUpdatePayload } from "../utils/service-form"
import { fetchAllPages, type Page } from "./paginate"

/** RF15 — Todos os serviços (ativos e inativos), em ordem alfabética. */
export function listServices(): Promise<Service[]> {
  return fetchAllPages((query) => apiFetchCached<Page<Service>>(`services?${query}`))
}

/** RF15 — Cadastra o serviço (apenas Administrador); 409 se o nome já existe. */
export function createService(input: ServiceCreatePayload) {
  return apiFetch<Service>("services", { method: "POST", body: input })
}

/** Edita só os campos enviados (pelo menos um). */
export function updateService(id: string, input: ServiceUpdatePayload) {
  return apiFetch<Service>(`services/${encodeURIComponent(id)}`, { method: "PATCH", body: input })
}

/** Exclui de vez; a API recusa (409) serviços com agendamentos. */
export function deleteService(id: string) {
  return apiFetch<void>(`services/${encodeURIComponent(id)}`, { method: "DELETE" })
}
