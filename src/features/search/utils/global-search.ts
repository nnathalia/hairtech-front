import { foldText } from "@/shared/utils/text"

/** Mínimo de caracteres para buscar: menos que isso traz resultado demais. */
export const MIN_SEARCH_LENGTH = 2

/** Máximo de itens por grupo no painel da busca. */
export const MAX_RESULTS_PER_GROUP = 5

type SearchableCustomer = { id: string; name: string; phone: string }

type SearchableAppointment = {
  id: string
  date: string
  startTime: string
  customer: { name: string; phone: string }
  service: { name: string }
  professional: { name: string }
}

/** Termo pronto para comparar: sem acentos e caixa; `digits` só quando parece telefone. */
function prepare(search: string) {
  const term = foldText(search.trim())
  const digits = term.replace(/\D/g, "")
  // Só compara o telefone quando a busca parece um número ("(69) 9", "9988").
  const looksLikePhone = digits.length > 0 && /^[\d\s()+\-.]+$/.test(term)
  return { term, phoneDigits: looksLikePhone ? digits : null }
}

function matchesPerson(person: { name: string; phone: string }, query: ReturnType<typeof prepare>) {
  if (query.phoneDigits) return person.phone.replace(/\D/g, "").includes(query.phoneDigits)
  return foldText(person.name).includes(query.term)
}

/** Clientes pelo nome ou telefone; quem começa com o termo vem antes. */
export function searchCustomersGlobally<T extends SearchableCustomer>(customers: T[], search: string): T[] {
  const query = prepare(search)
  if (query.term.length < MIN_SEARCH_LENGTH) return []

  const startsWith = (customer: T) => (foldText(customer.name).startsWith(query.term) ? 0 : 1)
  return customers
    .filter((customer) => matchesPerson(customer, query))
    .sort((a, b) => startsWith(a) - startsWith(b) || a.name.localeCompare(b.name, "pt-BR"))
    .slice(0, MAX_RESULTS_PER_GROUP)
}

/**
 * Agendamentos pelo cliente (nome ou telefone), serviço ou profissional.
 * Os próximos vêm primeiro, do mais cedo ao mais tarde; depois os passados,
 * do mais recente ao mais antigo.
 */
export function searchAppointmentsGlobally<T extends SearchableAppointment>(
  appointments: T[],
  search: string,
  today: string
): T[] {
  const query = prepare(search)
  if (query.term.length < MIN_SEARCH_LENGTH) return []

  const matches = appointments.filter(
    (appointment) =>
      matchesPerson(appointment.customer, query) ||
      (!query.phoneDigits &&
        (foldText(appointment.service.name).includes(query.term) ||
          foldText(appointment.professional.name).includes(query.term)))
  )

  const key = (appointment: T) => `${appointment.date}T${appointment.startTime}`
  const upcoming = matches.filter((item) => item.date >= today).sort((a, b) => key(a).localeCompare(key(b)))
  const past = matches.filter((item) => item.date < today).sort((a, b) => key(b).localeCompare(key(a)))
  return [...upcoming, ...past].slice(0, MAX_RESULTS_PER_GROUP)
}
