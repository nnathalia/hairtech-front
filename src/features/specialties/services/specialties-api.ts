import "server-only"

import { apiFetch, apiFetchCached } from "@/features/auth"

import type { Specialty } from "../types/specialty"
import type { SpecialtyCreatePayload, SpecialtyUpdatePayload } from "../utils/specialty-form"

type SpecialtyPage = {
  data: Specialty[]
  meta: { page: number; limit: number; total: number; totalPages: number }
}

/** Máximo por página aceito pela API. */
const PAGE_SIZE = 100

/**
 * RF12 — Todas as especialidades, em ordem alfabética. A tela busca e conta no
 * navegador, então juntamos as páginas aqui.
 */
export async function listSpecialties(): Promise<Specialty[]> {
  const fetchPage = (page: number) =>
    apiFetchCached<SpecialtyPage>(`specialties?${new URLSearchParams({ page: String(page), limit: String(PAGE_SIZE) })}`)

  const first = await fetchPage(1)
  if (first.meta.totalPages <= 1) return first.data

  const rest = await Promise.all(
    Array.from({ length: first.meta.totalPages - 1 }, (_, index) => fetchPage(index + 2))
  )
  return [first.data, ...rest.map((page) => page.data)].flat()
}

/** RF12 — Cadastra a especialidade (apenas Administrador); 409 se o nome já existe. */
export function createSpecialty(input: SpecialtyCreatePayload) {
  return apiFetch<Specialty>("specialties", { method: "POST", body: input })
}

/** Edita só os campos enviados (pelo menos um). */
export function updateSpecialty(id: string, input: SpecialtyUpdatePayload) {
  return apiFetch<Specialty>(`specialties/${encodeURIComponent(id)}`, { method: "PATCH", body: input })
}

/** Exclui de vez; a API recusa (409) especialidades usadas por serviços ou profissionais. */
export function deleteSpecialty(id: string) {
  return apiFetch<void>(`specialties/${encodeURIComponent(id)}`, { method: "DELETE" })
}
