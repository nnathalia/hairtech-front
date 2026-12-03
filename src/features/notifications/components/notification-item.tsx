import { Ban, CalendarPlus, CircleCheck, TriangleAlert, type LucideIcon } from "lucide-react"

import { cn } from "@/shared/utils/cn"

import type { AppNotification, NotificationType } from "../types/notification"
import { formatNotificationTime } from "../utils/format"

/**
 * Cor e ícone por tipo, como na tela 27. Hoje o tipo INFO só é usado para
 * "Novo agendamento", por isso o calendário.
 */
const TYPE_STYLES: Record<NotificationType, { icon: LucideIcon; tone: string }> = {
  INFO: { icon: CalendarPlus, tone: "bg-green-tint text-green" },
  SUCCESS: { icon: CircleCheck, tone: "bg-green-tint text-green" },
  WARNING: { icon: TriangleAlert, tone: "bg-st-done-bg text-st-done" },
  ERROR: { icon: Ban, tone: "bg-st-cancel-bg text-st-cancel" },
}

type NotificationItemProps = {
  notification: AppNotification
  now: Date
  /** Marca como lida. Só as não lidas são clicáveis. */
  onRead: (notification: AppNotification) => void
}

/** Linha do painel de notificações (tela 27). Não lida: fundo claro, ponto dourado e clique para ler. */
function NotificationItem({ notification, now, onRead }: NotificationItemProps) {
  const { icon: Icon, tone } = TYPE_STYLES[notification.type] ?? TYPE_STYLES.INFO
  const unread = !notification.read

  const content = (
    <>
      <span
        aria-hidden
        data-slot="notification-icon"
        className={cn("flex size-9.5 shrink-0 items-center justify-center rounded-[10px] [&_svg]:size-4.75", tone)}
      >
        <Icon />
      </span>
      <span className="flex min-w-0 flex-1 flex-col gap-0.75">
        <span className="flex items-center gap-2">
          <span className="min-w-0 flex-1 text-[13.5px] font-semibold text-ink">{notification.title}</span>
          {unread && <span aria-hidden className="size-2 shrink-0 rounded-full bg-gold" />}
        </span>
        <span className="text-[12.5px] leading-[1.45] text-subtle">{notification.message}</span>
        <time dateTime={notification.createdAt} className="text-[11.5px] font-medium text-subtle-2">
          {formatNotificationTime(notification.createdAt, now)}
        </time>
      </span>
    </>
  )

  const rowClassName = "flex w-full gap-3.25 border-b border-divider py-3.5 pr-5 pl-6 text-left"

  return (
    <li>
      {unread ? (
        <button
          type="button"
          onClick={() => onRead(notification)}
          className={cn(
            rowClassName,
            "cursor-pointer bg-unread-bg transition-colors outline-none hover:bg-green-tint/40 focus-visible:bg-green-tint/40 focus-visible:ring-3 focus-visible:ring-ring/25 focus-visible:ring-inset"
          )}
        >
          {content}
          <span className="sr-only">Não lida. Marcar como lida.</span>
        </button>
      ) : (
        <div className={cn(rowClassName, "bg-surface")}>{content}</div>
      )}
    </li>
  )
}

export { NotificationItem }
