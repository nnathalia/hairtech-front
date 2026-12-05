/**
 * Datas e horários da agenda. Datas ficam como texto AAAA-MM-DD e horários
 * como HH:MM, como a API devolve; as contas usam UTC para não depender do
 * fuso de quem abre a tela.
 */

import { APP_TIME_ZONE } from "@/shared/utils/time-zone"

/** Fuso do estabelecimento (`NEXT_PUBLIC_APP_TIME_ZONE`, o mesmo da API). */
export const AGENDA_TIME_ZONE = APP_TIME_ZONE

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/

const MONTHS = [
  "janeiro",
  "fevereiro",
  "março",
  "abril",
  "maio",
  "junho",
  "julho",
  "agosto",
  "setembro",
  "outubro",
  "novembro",
  "dezembro",
]

/** Dias pelo número do JavaScript: 0 = domingo … 6 = sábado. */
const WEEKDAYS = ["Domingo", "Segunda", "Terça", "Quarta", "Quinta", "Sexta", "Sábado"]

function toUtc(date: string) {
  return new Date(`${date}T00:00:00Z`)
}

/** "2026-02-30" não passa: a data precisa existir no calendário. */
export function isCalendarDate(value: string) {
  if (!DATE_PATTERN.test(value)) return false
  const date = toUtc(value)
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value)
}

/** Dia de hoje (AAAA-MM-DD) no fuso do estabelecimento. */
export function todayInTimeZone(now = new Date(), timeZone = AGENDA_TIME_ZONE) {
  // en-CA formata como AAAA-MM-DD.
  return new Intl.DateTimeFormat("en-CA", { timeZone, year: "numeric", month: "2-digit", day: "2-digit" }).format(now)
}

/** Minutos desde a meia-noite, agora, no fuso do estabelecimento. */
export function minutesNowInTimeZone(now = new Date(), timeZone = AGENDA_TIME_ZONE) {
  const parts = new Intl.DateTimeFormat("en-GB", { timeZone, hour: "2-digit", minute: "2-digit", hourCycle: "h23" })
    .formatToParts(now)
  const value = (type: string) => Number(parts.find((part) => part.type === type)?.value ?? 0)
  return value("hour") * 60 + value("minute")
}

/** "13:30" → 810. */
export function toMinutes(time: string) {
  const [hours, minutes] = time.split(":").map(Number)
  return hours * 60 + minutes
}

/** 810 → "13:30". */
export function fromMinutes(total: number) {
  const hours = Math.floor(total / 60)
  const minutes = total % 60
  return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}`
}

export function addDays(date: string, days: number) {
  const next = toUtc(date)
  next.setUTCDate(next.getUTCDate() + days)
  return next.toISOString().slice(0, 10)
}

/** 0 = domingo … 6 = sábado. */
export function weekdayOf(date: string) {
  return toUtc(date).getUTCDay()
}

/** Segunda-feira da semana do dia. */
export function startOfWeek(date: string) {
  return addDays(date, -((weekdayOf(date) + 6) % 7))
}

/** Os 7 dias da semana do dia, de segunda a domingo. */
export function weekDates(date: string) {
  const monday = startOfWeek(date)
  return Array.from({ length: 7 }, (_, index) => addDays(monday, index))
}

/** Número da semana no padrão ISO 8601 e o ano a que ela pertence. */
export function isoWeek(date: string) {
  // A semana ISO pertence ao ano da sua quinta-feira.
  const thursday = addDays(startOfWeek(date), 3)
  const year = Number(thursday.slice(0, 4))
  const firstThursday = addDays(startOfWeek(`${year}-01-04`), 3)
  const week = 1 + Math.round((toUtc(thursday).getTime() - toUtc(firstThursday).getTime()) / (7 * 86_400_000))
  return { week, year }
}

function parts(date: string) {
  const [year, month, day] = date.split("-").map(Number)
  return { year, month, day }
}

const twoDigits = (value: number) => String(value).padStart(2, "0")

/** "Sexta-feira, 12 de junho" (título da agenda diária). */
export function formatLongDay(date: string) {
  const { month, day } = parts(date)
  const weekday = weekdayOf(date)
  const name = weekday === 0 || weekday === 6 ? WEEKDAYS[weekday] : `${WEEKDAYS[weekday]}-feira`
  return `${name}, ${day} de ${MONTHS[month - 1]}`
}

/** "Sexta, 12 de junho" (detalhe do agendamento). */
export function formatDayWithWeekday(date: string) {
  const { month, day } = parts(date)
  return `${WEEKDAYS[weekdayOf(date)]}, ${day} de ${MONTHS[month - 1]}`
}

/** "Sex, 12 jun 2026" (resumo do novo agendamento); sem o ano: "Sex, 12 jun". */
export function formatShortDate(date: string, { withYear = true } = {}) {
  const { year, month, day } = parts(date)
  const text = `${weekdayShort(date)}, ${twoDigits(day)} ${MONTHS[month - 1].slice(0, 3)}`
  return withYear ? `${text} ${year}` : text
}

/** "Sex". */
export function weekdayShort(date: string) {
  return WEEKDAYS[weekdayOf(date)].slice(0, 3)
}

/** "08 – 13 de junho"; entre meses: "29 de junho – 04 de julho"; entre anos, com os anos. */
export function formatDateRange(from: string, to: string) {
  const start = parts(from)
  const end = parts(to)
  const endText = `${twoDigits(end.day)} de ${MONTHS[end.month - 1]}`
  if (start.year !== end.year) {
    return `${twoDigits(start.day)} de ${MONTHS[start.month - 1]} de ${start.year} – ${endText} de ${end.year}`
  }
  if (start.month !== end.month) return `${twoDigits(start.day)} de ${MONTHS[start.month - 1]} – ${endText}`
  return `${twoDigits(start.day)} – ${endText}`
}

/** "Hoje", "Amanhã" ou "Ontem"; `null` para outros dias. */
export function relativeDayLabel(date: string, today: string) {
  if (date === today) return "Hoje"
  if (date === addDays(today, 1)) return "Amanhã"
  if (date === addDays(today, -1)) return "Ontem"
  return null
}
