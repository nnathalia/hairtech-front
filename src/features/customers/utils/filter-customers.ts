import type { Customer, CustomerSort } from "../types/customer"

/** Remove acentos e caixa ("joao" encontra "João"), como a busca da API. */
function normalize(text: string) {
  return text.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase().trim()
}

/** Busca por parte do nome ou do telefone (ignorando a formatação). */
export function searchCustomers(customers: Customer[], search: string): Customer[] {
  const term = normalize(search)
  if (!term) return customers
  const digits = term.replace(/\D/g, "")
  // Só compara o telefone quando a busca parece um número ("(69) 9", "9988").
  const looksLikePhone = digits.length > 0 && /^[\d\s()+\-.]+$/.test(term)

  return customers.filter(
    (customer) => normalize(customer.name).includes(term) || (looksLikePhone && customer.phone.includes(digits))
  )
}

const byName = (a: Customer, b: Customer) => a.name.localeCompare(b.name, "pt-BR")

const COMPARATORS: Record<CustomerSort, (a: Customer, b: Customer) => number> = {
  // Quem nunca veio fica no fim.
  lastVisit: (a, b) =>
    (b.lastVisit ?? "").localeCompare(a.lastVisit ?? "") || byName(a, b),
  name: byName,
  visits: (a, b) => b.visits - a.visits || byName(a, b),
  recent: (a, b) => b.createdAt.localeCompare(a.createdAt) || byName(a, b),
}

export function sortCustomers(customers: Customer[], sort: CustomerSort): Customer[] {
  return [...customers].sort(COMPARATORS[sort])
}
