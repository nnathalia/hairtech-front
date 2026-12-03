"use client"

import * as React from "react"
import { Bell } from "lucide-react"

import { Sheet, SheetContent } from "@/shared/components/ui/sheet"

import { getUnreadCountAction } from "../actions/notification-actions"
import { NotificationsPanel } from "./notifications-panel"

/** De quanto em quanto tempo o sino confere se chegaram notificações (ms). */
const POLL_INTERVAL = 60_000

/**
 * Sino da barra superior (RF28): ponto dourado quando há não lidas e abre o
 * painel de notificações (tela 27). O total é conferido ao montar, a cada
 * minuto com a aba visível e quando a aba volta a ficar visível.
 */
function NotificationBell() {
  const [open, setOpen] = React.useState(false)
  const [unreadCount, setUnreadCount] = React.useState(0)

  React.useEffect(() => {
    let active = true
    async function refresh() {
      if (document.visibilityState !== "visible") return
      const count = await getUnreadCountAction()
      if (active && count !== null) setUnreadCount(count)
    }

    void refresh()
    const interval = window.setInterval(refresh, POLL_INTERVAL)
    document.addEventListener("visibilitychange", refresh)
    return () => {
      active = false
      window.clearInterval(interval)
      document.removeEventListener("visibilitychange", refresh)
    }
  }, [])

  const label = unreadCount > 0 ? `Notificações, ${unreadCount} não lidas` : "Notificações"

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <button
        type="button"
        aria-label={label}
        aria-haspopup="dialog"
        onClick={() => setOpen(true)}
        className="relative inline-flex size-9.5 shrink-0 cursor-pointer items-center justify-center rounded-sm border border-border bg-surface text-subtle transition-colors outline-none hover:bg-green-tint hover:text-green-d focus-visible:ring-3 focus-visible:ring-ring/25"
      >
        <Bell aria-hidden className="size-4.5" />
        {unreadCount > 0 && (
          <span
            aria-hidden
            data-slot="unread-dot"
            className="absolute top-1.5 right-1.5 size-1.75 rounded-full bg-gold ring-[1.5px] ring-surface"
          />
        )}
      </button>
      <SheetContent>
        <NotificationsPanel unreadCount={unreadCount} onUnreadCountChange={setUnreadCount} />
      </SheetContent>
    </Sheet>
  )
}

export { NotificationBell }
