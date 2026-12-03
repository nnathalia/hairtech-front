/**
 * Cliente como a API devolve (`GET /customers`, `GET /customers/:id`).
 *
 * `createdAt`, `visits` e `lastVisit` alimentam "Cliente desde",
 * Visitas e Última visita (telas 12 e 14).
 */
export type Customer = {
  id: string
  name: string
  /** Só dígitos: DDD + número ("69998779012"). */
  phone: string
  /** AAAA-MM-DD. */
  birthDate: string | null
  notes: string | null
  /**
   * Data e hora do cadastro (ISO 8601, UTC). Clientes anteriores a este campo
   * trazem a data do primeiro agendamento.
   */
  createdAt: string
  /** Visitas: agendamentos concluídos (os mesmos do histórico). */
  visits: number
  /** Data (AAAA-MM-DD) da última visita concluída; `null` se nunca concluiu uma. */
  lastVisit: string | null
}

/** Item do histórico (`GET /customers/:id/history`): só atendimentos concluídos. */
export type CustomerHistoryItem = {
  id: string
  /** AAAA-MM-DD. */
  date: string
  service: { id: string; name: string }
  professional: { id: string; name: string }
  price: number
}

export type CustomerHistory = {
  items: CustomerHistoryItem[]
  /** Totais de todo o histórico, não só do que foi carregado. */
  summary: { total: number; totalValue: number }
}

export type CustomerSort = "lastVisit" | "name" | "visits" | "recent"

/** Valores do modal de cadastro/edição (tela 13). */
export type CustomerFormValues = {
  name: string
  /** Como digitado, com a máscara: "(69) 99988-7766". */
  phone: string
  /** AAAA-MM-DD do `<input type="date">`; vazio quando não informada. */
  birthDate: string
  notes: string
}

export type CustomerFormField = keyof CustomerFormValues

export type CustomerFormErrors = Partial<Record<CustomerFormField, string>>

/** Resultado de `saveCustomerAction`. */
export type SaveCustomerResult =
  | { status: "success" }
  | { status: "error"; message?: string; fieldErrors?: CustomerFormErrors }

/**
 * Resultado de `deleteCustomerAction`:
 * - `blocked`: cliente com agendamentos (tela 12b); `appointments` é o total
 *   informado pela API, quando ela informa.
 */
export type DeleteCustomerResult =
  | { status: "success" }
  | { status: "blocked"; appointments: number | null }
  | { status: "error"; message: string }
