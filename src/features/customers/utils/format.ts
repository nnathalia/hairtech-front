import { APP_TIME_ZONE } from "@/shared/utils/time-zone"

/** Meses abreviados como no protótipo: "05 jun 2026", "fev 2026" (sem ponto). */
const MONTHS = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"]

/**
 * Fuso do estabelecimento (`NEXT_PUBLIC_APP_TIME_ZONE`, o mesmo da API), igual
 * no servidor e no navegador para os dois mostrarem a mesma data de cadastro.
 */
const TIME_ZONE = APP_TIME_ZONE

const currency = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" })

/** "2026-06-05" → "05 jun 2026". */
export function formatDate(date: string) {
  const [year, month, day] = date.split("-")
  return `${day} ${MONTHS[Number(month) - 1]} ${year}`
}

/** Ano e mês (1–12) de um instante, no fuso do estabelecimento; `null` se a data for inválida. */
function yearMonth(isoDateTime: string | null | undefined) {
  const date = new Date(isoDateTime ?? "")
  if (Number.isNaN(date.getTime())) return null
  const parts = new Intl.DateTimeFormat("en-US", { timeZone: TIME_ZONE, year: "numeric", month: "numeric" })
    .formatToParts(date)
  const value = (type: string) => Number(parts.find((part) => part.type === type)?.value)
  return { year: value("year"), month: value("month") }
}

/** Ano do cadastro; `null` sem data de cadastro. */
export function createdYear(createdAt: string | null | undefined) {
  return yearMonth(createdAt)?.year ?? null
}

/** "Cliente desde 2023" (lista); `null` sem data de cadastro. */
export function customerSinceYear(createdAt: string | null | undefined) {
  const year = createdYear(createdAt)
  return year && `Cliente desde ${year}`
}

/** "Cliente desde fev 2026" (perfil); `null` sem data de cadastro. */
export function customerSinceMonth(createdAt: string | null | undefined) {
  const since = yearMonth(createdAt)
  return since && `Cliente desde ${MONTHS[since.month - 1]} ${since.year}`
}

/** "R$ 1.340,50". O espaço do Intl vira espaço comum, para busca e testes. */
export function formatCurrency(value: number) {
  return currency.format(value).replace(/\s/g, " ")
}

export function pluralize(count: number, singular: string, plural: string) {
  return `${count} ${count === 1 ? singular : plural}`
}
