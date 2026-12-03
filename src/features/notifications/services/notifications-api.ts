import "server-only"

import { apiFetch } from "@/features/auth"

import type { AppNotification, NotificationFilter, NotificationListResponse } from "../types/notification"

/** Itens por página do painel. */
export const NOTIFICATIONS_PAGE_SIZE = 20

/** RF28 — Notificações do usuário logado, das mais novas para as mais antigas. */
export function listNotifications(filter: NotificationFilter, page: number) {
  const params = new URLSearchParams({ page: String(page), limit: String(NOTIFICATIONS_PAGE_SIZE) })
  if (filter === "unread") params.set("read", "false")
  return apiFetch<NotificationListResponse>(`notifications?${params}`)
}

/** RF28 — Quantas notificações o usuário logado ainda não leu (ponto do sino). */
export async function getUnreadCount() {
  const { count } = await apiFetch<{ count: number }>("notifications/unread-count")
  return count
}

/** RF28 — Marca uma notificação como lida. Ela continua na lista completa (RN46). */
export function markNotificationRead(id: string) {
  return apiFetch<AppNotification>(`notifications/${encodeURIComponent(id)}/read`, { method: "PATCH" })
}

/** RF28 — Marca como lidas todas as não lidas; devolve quantas mudaram. */
export async function markAllNotificationsRead() {
  const { updated } = await apiFetch<{ updated: number }>("notifications/read-all", { method: "PATCH" })
  return updated
}
