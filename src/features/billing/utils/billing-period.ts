import { APP_TIME_ZONE } from "@/shared/utils/time-zone"

import type { BillingPeriod, BillingPreset } from "../types/billing"

/**
 * O período fica na URL (`/faturamento?inicio=2026-05-01&fim=2026-05-31`):
 * o link pode ser recarregado ou compartilhado. O mês atual, padrão, fica fora.
 */
export const BILLING_PARAMS = { dateFrom: "inicio", dateTo: "fim" } as const

/** Maior período aceito pela API (um ano bissexto). */
export const MAX_PERIOD_DAYS = 366

/** Fuso do estabelecimento (`NEXT_PUBLIC_APP_TIME_ZONE`, o mesmo da API). */
export const BILLING_TIME_ZONE = APP_TIME_ZONE

const DAY_MS = 24 * 60 * 60 * 1000
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/

type SearchParams = Record<string, string | string[] | undefined>

const toTime = (date: string) => Date.parse(`${date}T00:00:00Z`)
const toDate = (time: number) => new Date(time).toISOString().slice(0, 10)

function first(value: string | string[] | undefined) {
  return (Array.isArray(value) ? value[0] : value)?.trim() ?? ""
}

/** "2026-05-01" + 6 → "2026-05-07". */
export const addDays = (date: string, days: number) => toDate(toTime(date) + days * DAY_MS)

/** Dias do período, os dois incluídos ("2026-05-01".."2026-05-31" → 31). */
export const daysInPeriod = ({ dateFrom, dateTo }: BillingPeriod) =>
  Math.round((toTime(dateTo) - toTime(dateFrom)) / DAY_MS) + 1

/** "2026-02-30" não passa: a data precisa existir no calendário. */
export function isCalendarDate(value: string) {
  if (!DATE_PATTERN.test(value)) return false
  const date = new Date(`${value}T00:00:00Z`)
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value)
}

/** Dia de hoje (AAAA-MM-DD) no fuso do estabelecimento. */
export function todayInTimeZone(now = new Date(), timeZone = BILLING_TIME_ZONE) {
  // en-CA formata como AAAA-MM-DD.
  return new Intl.DateTimeFormat("en-CA", { timeZone, year: "numeric", month: "2-digit", day: "2-digit" }).format(now)
}

/** Se o período é um mês inteiro do calendário (dia 1º ao último dia do mesmo mês). */
export function isWholeMonth({ dateFrom, dateTo }: BillingPeriod) {
  return dateFrom.endsWith("-01") && dateFrom.slice(0, 7) === dateTo.slice(0, 7) && addDays(dateTo, 1).endsWith("-01")
}

/** Período de cada atalho, a partir de hoje. A semana vai de segunda a domingo. */
export function presetPeriod(preset: Exclude<BillingPreset, "custom">, today: string): BillingPeriod {
  if (preset === "today") return { dateFrom: today, dateTo: today }
  if (preset === "week") {
    // getUTCDay: 0 = domingo. Segunda-feira = 0 dias atrás.
    const sinceMonday = (new Date(toTime(today)).getUTCDay() + 6) % 7
    const dateFrom = addDays(today, -sinceMonday)
    return { dateFrom, dateTo: addDays(dateFrom, 6) }
  }
  const dateFrom = `${today.slice(0, 8)}01`
  const nextMonth = addDays(dateFrom, 32).slice(0, 8)
  return { dateFrom, dateTo: addDays(`${nextMonth}01`, -1) }
}

/** O atalho que corresponde ao período, ou "custom". */
export function presetOf(period: BillingPeriod, today: string): BillingPreset {
  const presets = ["today", "week", "month"] as const
  return (
    presets.find((preset) => {
      const candidate = presetPeriod(preset, today)
      return candidate.dateFrom === period.dateFrom && candidate.dateTo === period.dateTo
    }) ?? "custom"
  )
}

/** Fim mais distante aceito para um início (366 dias, contando os dois). */
export const maxDateTo = (dateFrom: string) => addDays(dateFrom, MAX_PERIOD_DAYS - 1)

/** Início mais antigo aceito para um fim. */
export const minDateFrom = (dateTo: string) => addDays(dateTo, -(MAX_PERIOD_DAYS - 1))

/**
 * Lê o período da URL. Valores inválidos voltam ao mês atual em vez de virar
 * erro da API; um período invertido troca as pontas e um longo demais é cortado.
 */
export function parseBillingPeriod(params: SearchParams, today: string): BillingPeriod {
  const month = presetPeriod("month", today)
  let dateFrom = first(params[BILLING_PARAMS.dateFrom])
  let dateTo = first(params[BILLING_PARAMS.dateTo])
  if (!isCalendarDate(dateFrom)) dateFrom = month.dateFrom
  if (!isCalendarDate(dateTo)) dateTo = month.dateTo
  if (dateFrom > dateTo) [dateFrom, dateTo] = [dateTo, dateFrom]
  if (dateTo > maxDateTo(dateFrom)) dateTo = maxDateTo(dateFrom)
  return { dateFrom, dateTo }
}

/** Query de `GET /billing` e `GET /billing/report`. */
export function toApiQuery({ dateFrom, dateTo }: BillingPeriod) {
  return new URLSearchParams({ dateFrom, dateTo })
}

/** Query com o período na URL do front; o mês atual (padrão) fica de fora. */
export function toPageQuery(period: BillingPeriod, today: string) {
  const month = presetPeriod("month", today)
  if (period.dateFrom === month.dateFrom && period.dateTo === month.dateTo) return ""
  return new URLSearchParams({ [BILLING_PARAMS.dateFrom]: period.dateFrom, [BILLING_PARAMS.dateTo]: period.dateTo }).toString()
}

/** Endereço da tela com o período. */
export function billingHref(period: BillingPeriod, today: string) {
  const query = toPageQuery(period, today)
  return query ? `/faturamento?${query}` : "/faturamento"
}

/** Endereço do PDF (Route Handler que repassa `GET /billing/report`), sempre com as datas. */
export function reportHref({ dateFrom, dateTo }: BillingPeriod) {
  return `/faturamento/relatorio?${new URLSearchParams({ [BILLING_PARAMS.dateFrom]: dateFrom, [BILLING_PARAMS.dateTo]: dateTo })}`
}
