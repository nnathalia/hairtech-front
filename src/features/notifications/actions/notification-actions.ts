"use server"

import { unstable_rethrow } from "next/navigation"

import { toUserMessage } from "@/features/auth"

import {
  getUnreadCount,
  listNotifications,
  markAllNotificationsRead,
  markNotificationRead,
} from "../services/notifications-api"
import type {
  LoadNotificationsResult,
  NotificationActionResult,
  NotificationFilter,
} from "../types/notification"

const LOAD_FAILED = "Não foi possível carregar as notificações. Tente de novo."
const NOT_FOUND = "Esta notificação não foi encontrada."
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

/**
 * RF28 — Tela 27 · Uma página do painel de notificações e o total de não
 * lidas. Os dados vêm do navegador, então o filtro e a página são conferidos aqui.
 */
export async function loadNotificationsAction(
  filter: NotificationFilter,
  page: number
): Promise<LoadNotificationsResult> {
  if ((filter !== "all" && filter !== "unread") || !Number.isInteger(page) || page < 1) {
    return { status: "error", message: LOAD_FAILED }
  }

  try {
    const [list, unreadCount] = await Promise.all([listNotifications(filter, page), getUnreadCount()])
    return {
      status: "success",
      notifications: list.data,
      hasMore: list.meta.page < list.meta.totalPages,
      unreadCount,
    }
  } catch (error) {
    unstable_rethrow(error)
    return { status: "error", message: toUserMessage(error) }
  }
}

/** RF28 — Total de não lidas, para o ponto do sino. `null` se a API falhar (o sino só não muda). */
export async function getUnreadCountAction(): Promise<number | null> {
  try {
    return await getUnreadCount()
  } catch (error) {
    unstable_rethrow(error)
    return null
  }
}

/** RF28 — Marca uma notificação do usuário logado como lida. */
export async function markNotificationReadAction(id: string): Promise<NotificationActionResult> {
  if (typeof id !== "string" || !UUID.test(id)) return { status: "error", message: NOT_FOUND }

  try {
    await markNotificationRead(id)
    return { status: "success" }
  } catch (error) {
    unstable_rethrow(error)
    return { status: "error", message: toUserMessage(error, { 404: NOT_FOUND }) }
  }
}

/** RF28 — Marca todas as notificações do usuário logado como lidas. */
export async function markAllNotificationsReadAction(): Promise<NotificationActionResult> {
  try {
    await markAllNotificationsRead()
    return { status: "success" }
  } catch (error) {
    unstable_rethrow(error)
    return { status: "error", message: toUserMessage(error) }
  }
}
