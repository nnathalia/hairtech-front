"use client"

import * as React from "react"
import { BellOff, CheckCheck } from "lucide-react"

import { Button } from "@/shared/components/ui/button"
import { SheetDescription, SheetHeader, SheetTitle } from "@/shared/components/ui/sheet"
import { useToast } from "@/shared/components/ui/toast"
import { Tooltip } from "@/shared/components/ui/tooltip"
import { cn } from "@/shared/utils/cn"
import { SCROLL_AREA_CLASS } from "@/shared/utils/scroll-area"

import {
  loadNotificationsAction,
  markAllNotificationsReadAction,
  markNotificationReadAction,
} from "../actions/notification-actions"
import type { AppNotification, LoadNotificationsResult, NotificationFilter } from "../types/notification"
import { formatUnreadCount, groupNotificationsByDay } from "../utils/format"
import { NotificationItem } from "./notification-item"

type ListState =
  | { status: "loading" }
  | { status: "error"; message: string }
  | {
      status: "ready"
      notifications: AppNotification[]
      page: number
      hasMore: boolean
      loadingMore: boolean
      /** Momento da carga: base de "há 5 min" e de "Hoje"/"Ontem". */
      now: Date
    }

type NotificationsPanelProps = {
  unreadCount: number
  onUnreadCountChange: React.Dispatch<React.SetStateAction<number>>
}

/**
 * Tela 27 · Painel de notificações — RF28. Conteúdo do `Sheet` aberto pelo
 * sino: filtro entre todas e não lidas, marcar uma (clique) ou todas como
 * lidas. Lidas continuam na lista completa (RN46).
 */
function NotificationsPanel({ unreadCount, onUnreadCountChange }: NotificationsPanelProps) {
  const toast = useToast()
  const [filter, setFilter] = React.useState<NotificationFilter>("all")
  const [state, setState] = React.useState<ListState>({ status: "loading" })
  // Só a resposta do pedido mais recente vale (trocar de filtro no meio da carga).
  const requestRef = React.useRef(0)

  const applyResult = React.useCallback(
    (request: number, page: number, result: LoadNotificationsResult) => {
      if (request !== requestRef.current) return

      if (result.status === "error") {
        if (page === 1) setState({ status: "error", message: result.message })
        else {
          setState((current) => (current.status === "ready" ? { ...current, loadingMore: false } : current))
          toast.error({ title: "Não foi possível carregar mais", description: result.message })
        }
        return
      }

      onUnreadCountChange(result.unreadCount)
      setState((current) => {
        const previous = page > 1 && current.status === "ready" ? current.notifications : []
        // Notificações novas deslocam as páginas: evita repetir o que já está na lista.
        const known = new Set(previous.map((notification) => notification.id))
        return {
          status: "ready",
          notifications: [...previous, ...result.notifications.filter((n) => !known.has(n.id))],
          page,
          hasMore: result.hasMore,
          loadingMore: false,
          now: new Date(),
        }
      })
    },
    [onUnreadCountChange, toast]
  )

  async function load(nextFilter: NotificationFilter, page: number) {
    const request = ++requestRef.current
    applyResult(request, page, await loadNotificationsAction(nextFilter, page))
  }

  // Primeira carga ao abrir o painel (o conteúdo do Sheet só monta aberto).
  React.useEffect(() => {
    const request = ++requestRef.current
    void loadNotificationsAction("all", 1).then((result) => applyResult(request, 1, result))
  }, [applyResult])

  function changeFilter(next: NotificationFilter) {
    if (next === filter) return
    setFilter(next)
    setState({ status: "loading" })
    void load(next, 1)
  }

  function loadMore() {
    if (state.status !== "ready" || state.loadingMore) return
    setState({ ...state, loadingMore: true })
    void load(filter, state.page + 1)
  }

  function setRead(ids: Set<string> | "all", read: boolean) {
    setState((current) =>
      current.status === "ready"
        ? {
            ...current,
            notifications: current.notifications.map((notification) =>
              ids === "all" || ids.has(notification.id) ? { ...notification, read } : notification
            ),
          }
        : current
    )
  }

  async function markRead(notification: AppNotification) {
    setRead(new Set([notification.id]), true)
    onUnreadCountChange((count) => Math.max(count - 1, 0))

    const result = await markNotificationReadAction(notification.id)
    if (result.status === "error") {
      setRead(new Set([notification.id]), false)
      onUnreadCountChange((count) => count + 1)
      toast.error({ title: "Não foi possível marcar como lida", description: result.message })
    }
  }

  async function markAllRead() {
    if (state.status !== "ready") return
    const unreadIds = new Set(state.notifications.filter((n) => !n.read).map((n) => n.id))
    const previousCount = unreadCount
    setRead("all", true)
    onUnreadCountChange(0)

    const result = await markAllNotificationsReadAction()
    if (result.status === "error") {
      setRead(unreadIds, false)
      onUnreadCountChange(previousCount)
      toast.error({ title: "Não foi possível marcar todas como lidas", description: result.message })
    }
  }

  return (
    <>
      <SheetHeader
        className="gap-2 pt-5 pr-5 pb-4.5"
        actions={
          <Tooltip content="Marcar todas como lidas">
            <button
              type="button"
              aria-label="Marcar todas como lidas"
              onClick={markAllRead}
              disabled={unreadCount === 0 || state.status !== "ready"}
              className="inline-flex size-8.5 shrink-0 cursor-pointer items-center justify-center rounded-sm bg-canvas text-subtle transition-colors outline-none hover:bg-green-tint hover:text-green-d focus-visible:ring-3 focus-visible:ring-ring/25 disabled:cursor-default disabled:opacity-45 disabled:hover:bg-canvas disabled:hover:text-subtle"
            >
              <CheckCheck aria-hidden className="size-4.25" />
            </button>
          </Tooltip>
        }
      >
        <SheetTitle>Notificações</SheetTitle>
        <SheetDescription className="text-xs">{formatUnreadCount(unreadCount)}</SheetDescription>
      </SheetHeader>

      <div role="group" aria-label="Filtrar notificações" className="flex shrink-0 items-center gap-2 border-b border-border px-6 py-3">
        <FilterChip active={filter === "all"} onClick={() => changeFilter("all")}>
          Todas
        </FilterChip>
        <FilterChip active={filter === "unread"} onClick={() => changeFilter("unread")} count={unreadCount}>
          Não lidas
        </FilterChip>
      </div>

      <div className={cn(SCROLL_AREA_CLASS, "flex-1")} aria-busy={state.status === "loading"}>
        {state.status === "loading" && <NotificationsSkeleton />}

        {state.status === "error" && (
          <div className="flex flex-col items-center gap-3 px-6 py-12 text-center">
            <p className="text-[13px] text-subtle">{state.message}</p>
            <Button variant="outline" size="sm" onClick={() => {
              setState({ status: "loading" })
              void load(filter, 1)
            }}>
              Tentar de novo
            </Button>
          </div>
        )}

        {state.status === "ready" && state.notifications.length === 0 && <EmptyState filter={filter} />}

        {state.status === "ready" && state.notifications.length > 0 && (
          <>
            {groupNotificationsByDay(state.notifications, state.now).map((group) => (
              <section key={group.label} aria-label={group.label}>
                <h3 className="sticky top-0 z-1 bg-group-bg px-6 pt-3.25 pb-1.75 ht-eyebrow text-subtle-2">
                  {group.label}
                </h3>
                <ul>
                  {group.notifications.map((notification) => (
                    <NotificationItem
                      key={notification.id}
                      notification={notification}
                      now={state.now}
                      onRead={markRead}
                    />
                  ))}
                </ul>
              </section>
            ))}
            {state.hasMore && (
              <div className="flex justify-center px-6 py-4">
                <Button variant="ghost" size="sm" onClick={loadMore} disabled={state.loadingMore}>
                  {state.loadingMore ? "Carregando…" : "Carregar mais"}
                </Button>
              </div>
            )}
          </>
        )}
      </div>
    </>
  )
}

function FilterChip({
  active,
  count,
  onClick,
  children,
}: {
  active: boolean
  count?: number
  onClick: () => void
  children: React.ReactNode
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={cn(
        "inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-2xl border px-3.25 text-[13px] font-semibold transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/25",
        active
          ? "border-transparent bg-green-tint text-green-d"
          : "border-border text-subtle hover:bg-canvas hover:text-ink",
        count !== undefined && count > 0 && "pr-2.25"
      )}
    >
      {children}
      {count !== undefined && count > 0 && (
        <span
          className={cn(
            "inline-flex h-4.5 min-w-4.5 items-center justify-center rounded-[9px] px-1.5 text-[11px] font-bold",
            active ? "bg-surface text-green-d" : "bg-border text-subtle"
          )}
        >
          {count > 99 ? "99+" : count}
        </span>
      )}
    </button>
  )
}

function EmptyState({ filter }: { filter: NotificationFilter }) {
  return (
    <div className="flex flex-col items-center gap-2 px-6 py-14 text-center">
      <span aria-hidden className="mb-1 flex size-11 items-center justify-center rounded-full bg-green-tint text-green">
        <BellOff className="size-5" />
      </span>
      <p className="text-[13.5px] font-semibold text-ink">
        {filter === "unread" ? "Tudo em dia" : "Nenhuma notificação"}
      </p>
      <p className="max-w-64 text-[12.5px] leading-[1.45] text-subtle">
        {filter === "unread"
          ? "Você já leu todas as suas notificações."
          : "Avisos sobre agendamentos e a sua equipe aparecem aqui."}
      </p>
    </div>
  )
}

function NotificationsSkeleton() {
  return (
    <div aria-label="Carregando notificações">
      {Array.from({ length: 5 }, (_, index) => (
        <div key={index} className="flex gap-3.25 border-b border-divider py-3.5 pr-5 pl-6">
          <span className="size-9.5 shrink-0 animate-pulse rounded-[10px] bg-muted" />
          <span className="flex flex-1 flex-col gap-2 pt-0.5">
            <span className="h-3.5 w-2/5 animate-pulse rounded-sm bg-muted" />
            <span className="h-3 w-4/5 animate-pulse rounded-sm bg-muted" />
            <span className="h-2.5 w-16 animate-pulse rounded-sm bg-muted" />
          </span>
        </div>
      ))}
    </div>
  )
}

export { NotificationsPanel }
