import "server-only"

import { apiFetch, apiFetchCached } from "@/features/auth"

import type { Customer, CustomerHistory, CustomerHistoryItem } from "../types/customer"
import type { CustomerCreatePayload, CustomerUpdatePayload } from "../utils/customer-form"

type PageMeta = { page: number; limit: number; total: number; totalPages: number }
type Page<T> = { data: T[]; meta: PageMeta }

/** Máximo por página aceito pela API. */
const PAGE_SIZE = 100

/** Busca a primeira página e, se houver mais, as demais em paralelo. */
async function fetchAllPages<P extends Page<unknown>>(path: string): Promise<{ first: P; items: P["data"] }> {
  const fetchPage = (page: number) =>
    apiFetchCached<P>(`${path}?${new URLSearchParams({ page: String(page), limit: String(PAGE_SIZE) })}`)

  const first = await fetchPage(1)
  if (first.meta.totalPages <= 1) return { first, items: first.data }

  const rest = await Promise.all(
    Array.from({ length: first.meta.totalPages - 1 }, (_, index) => fetchPage(index + 2))
  )
  return { first, items: [first.data, ...rest.map((page) => page.data)].flat() as P["data"] }
}

/**
 * RF09 — Todos os clientes. A tela busca, ordena e conta no navegador, então
 * juntamos as páginas aqui. Profissionais recebem só os clientes dos próprios
 * agendamentos (RN07): o filtro é da API.
 */
export async function listCustomers(): Promise<Customer[]> {
  const { items } = await fetchAllPages<Page<Customer>>("customers")
  return items
}

/** Dados de um cliente; a API responde 404 para quem o profissional não atendeu. */
export function getCustomer(id: string) {
  return apiFetchCached<Customer>(`customers/${encodeURIComponent(id)}`)
}

type HistoryPage = Page<CustomerHistoryItem> & { summary: CustomerHistory["summary"] }

/** RF11 — Atendimentos concluídos, do mais recente para o mais antigo. */
export async function getCustomerHistory(id: string): Promise<CustomerHistory> {
  const { first, items } = await fetchAllPages<HistoryPage>(`customers/${encodeURIComponent(id)}/history`)
  return {
    // Só o que a tela usa: o item da API também traz o cliente, horários e status.
    items: items.map(({ id, date, service, professional, price }) => ({ id, date, service, professional, price })),
    summary: first.summary,
  }
}

/** RF08 — Cadastra o cliente (Administrador e Recepcionista). */
export function createCustomer(input: CustomerCreatePayload) {
  return apiFetch<Customer>("customers", { method: "POST", body: input })
}

/** Edita só os campos enviados (pelo menos um). */
export function updateCustomer(id: string, input: CustomerUpdatePayload) {
  return apiFetch<Customer>(`customers/${encodeURIComponent(id)}`, { method: "PATCH", body: input })
}

/** RF10 — Exclui de vez; a API recusa (409) clientes com agendamentos. */
export function deleteCustomer(id: string) {
  return apiFetch<void>(`customers/${encodeURIComponent(id)}`, { method: "DELETE" })
}
