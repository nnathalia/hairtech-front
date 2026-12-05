import { APP_TIME_ZONE } from "@/shared/utils/time-zone"

import type { AppNotification } from "../types/notification"

/** Fuso do estabelecimento: "hoje" e "ontem" seguem o relógio do salão. */
export const NOTIFICATIONS_TIME_ZONE = APP_TIME_ZONE

const MINUTE = 60_000
const HOUR = 60 * MINUTE

type DateParts = { year: string; month: string; day: string; hour: string; minute: string }

function dateParts(date: Date, timeZone: string): DateParts {
  const parts = new Intl.DateTimeFormat("pt-BR", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(date)
  const value = (type: Intl.DateTimeFormatPartTypes) => parts.find((part) => part.type === type)?.value ?? ""
  return { year: value("year"), month: value("month"), day: value("day"), hour: value("hour"), minute: value("minute") }
}

/** "2026-11-30": o dia do instante no fuso do estabelecimento. */
function dayKey(date: Date, timeZone: string) {
  const { year, month, day } = dateParts(date, timeZone)
  return `${year}-${month}-${day}`
}

/** Quantos dias de calendário separam `date` de `now` (0 = hoje, 1 = ontem). */
function daysAgo(date: Date, now: Date, timeZone: string) {
  const toUtcDay = (key: string) => Date.UTC(Number(key.slice(0, 4)), Number(key.slice(5, 7)) - 1, Number(key.slice(8, 10)))
  return Math.round((toUtcDay(dayKey(now, timeZone)) - toUtcDay(dayKey(date, timeZone))) / (24 * HOUR))
}

/**
 * Quando a notificação chegou, como no protótipo: "agora", "há 5 min", "há 1 h"
 * (hoje), "ontem, 17:40" e, antes disso, "28/11, 09:12" (ou "28/11/2025, 09:12"
 * em outro ano).
 */
export function formatNotificationTime(createdAt: string, now: Date, timeZone = NOTIFICATIONS_TIME_ZONE) {
  const date = new Date(createdAt)
  if (Number.isNaN(date.getTime())) return ""

  const days = daysAgo(date, now, timeZone)
  const elapsed = now.getTime() - date.getTime()
  if (days <= 0) {
    if (elapsed < MINUTE) return "agora"
    if (elapsed < HOUR) return `há ${Math.floor(elapsed / MINUTE)} min`
    return `há ${Math.floor(elapsed / HOUR)} h`
  }

  const { year, month, day, hour, minute } = dateParts(date, timeZone)
  const time = `${hour}:${minute}`
  if (days === 1) return `ontem, ${time}`
  const sameYear = year === dateParts(now, timeZone).year
  return `${day}/${month}${sameYear ? "" : `/${year}`}, ${time}`
}

/** Rótulo do grupo do dia: "Hoje", "Ontem" ou "28 de novembro" (com o ano, se for outro). */
export function formatNotificationDay(createdAt: string, now: Date, timeZone = NOTIFICATIONS_TIME_ZONE) {
  const date = new Date(createdAt)
  if (Number.isNaN(date.getTime())) return "Sem data"

  const days = daysAgo(date, now, timeZone)
  if (days <= 0) return "Hoje"
  if (days === 1) return "Ontem"
  const sameYear = dateParts(date, timeZone).year === dateParts(now, timeZone).year
  return new Intl.DateTimeFormat("pt-BR", {
    timeZone,
    day: "numeric",
    month: "long",
    ...(sameYear ? {} : { year: "numeric" }),
  }).format(date)
}

export type NotificationGroup = { label: string; notifications: AppNotification[] }

/** Agrupa a lista (já das mais novas para as mais antigas) por dia, mantendo a ordem. */
export function groupNotificationsByDay(
  notifications: AppNotification[],
  now: Date,
  timeZone = NOTIFICATIONS_TIME_ZONE
): NotificationGroup[] {
  const groups: NotificationGroup[] = []
  for (const notification of notifications) {
    const label = formatNotificationDay(notification.createdAt, now, timeZone)
    const last = groups.at(-1)
    if (last?.label === label) last.notifications.push(notification)
    else groups.push({ label, notifications: [notification] })
  }
  return groups
}

/** "4 não lidas" · "1 não lida" · "Nenhuma não lida". */
export function formatUnreadCount(count: number) {
  if (count <= 0) return "Nenhuma não lida"
  return count === 1 ? "1 não lida" : `${count} não lidas`
}
