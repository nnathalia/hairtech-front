/** Define a cor e o ícone da notificação no painel. */
export type NotificationType = "INFO" | "SUCCESS" | "WARNING" | "ERROR"

/** Notificação do usuário logado, como devolvida por `GET /notifications` (RF27). */
export type AppNotification = {
  id: string
  type: NotificationType
  title: string
  message: string
  read: boolean
  /** Data e hora de geração (ISO 8601, UTC). */
  createdAt: string
}

export type NotificationListResponse = {
  data: AppNotification[]
  meta: { page: number; limit: number; total: number; totalPages: number }
}

/** Filtro do painel (tela 27): todas ou só as não lidas. */
export type NotificationFilter = "all" | "unread"

export type LoadNotificationsResult =
  | {
      status: "success"
      notifications: AppNotification[]
      /** Há mais páginas depois desta. */
      hasMore: boolean
      unreadCount: number
    }
  | { status: "error"; message: string }

export type NotificationActionResult = { status: "success" } | { status: "error"; message: string }
