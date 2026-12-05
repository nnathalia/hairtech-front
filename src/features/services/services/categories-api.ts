import "server-only"

import { apiFetch, apiFetchCached } from "@/features/auth"

import type { Category } from "../types/service"
import type { CategoryCreatePayload, CategoryUpdatePayload } from "../utils/category-form"
import { fetchAllPages, type Page } from "./paginate"

/** RF14 — Todas as categorias, em ordem alfabética. */
export function listCategories(): Promise<Category[]> {
  return fetchAllPages((query) => apiFetchCached<Page<Category>>(`categories?${query}`))
}

/** RF14 — Cadastra a categoria (apenas Administrador); 409 se o nome já existe. */
export function createCategory(input: CategoryCreatePayload) {
  return apiFetch<Category>("categories", { method: "POST", body: input })
}

/** Edita só os campos enviados (pelo menos um). */
export function updateCategory(id: string, input: CategoryUpdatePayload) {
  return apiFetch<Category>(`categories/${encodeURIComponent(id)}`, { method: "PATCH", body: input })
}

/** Exclui de vez; a API recusa (409) categorias com serviços vinculados. */
export function deleteCategory(id: string) {
  return apiFetch<void>(`categories/${encodeURIComponent(id)}`, { method: "DELETE" })
}
