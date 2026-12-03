import { render, screen, waitFor, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { beforeEach, describe, expect, it, vi } from "vitest"

import { Toaster } from "@/shared/components/ui/toast"

import type { AppNotification } from "../types/notification"
import { NotificationBell } from "./notification-bell"

const actions = vi.hoisted(() => ({
  getUnreadCountAction: vi.fn(),
  loadNotificationsAction: vi.fn(),
  markNotificationReadAction: vi.fn(),
  markAllNotificationsReadAction: vi.fn(),
}))
vi.mock("../actions/notification-actions", () => actions)

const unread: AppNotification = {
  id: "6e2c8a4f-1b3d-4f5a-9c7e-2d4f6a8b0c1e",
  type: "INFO",
  title: "Novo agendamento",
  message: "Mariana Costa — Coloração completa, 20/11/2026 às 14:00.",
  read: false,
  createdAt: new Date().toISOString(),
}
const read: AppNotification = {
  ...unread,
  id: "7c9e6679-7425-40de-944b-e07fc1f90ae7",
  type: "ERROR",
  title: "Agendamento cancelado",
  read: true,
}

function renderBell() {
  return render(
    <Toaster>
      <NotificationBell />
    </Toaster>
  )
}

async function openPanel() {
  await userEvent.click(await screen.findByRole("button", { name: "Notificações, 1 não lidas" }))
  return screen.findByRole("dialog")
}

describe("NotificationBell", () => {
  beforeEach(() => {
    vi.clearAllMocks()
    actions.getUnreadCountAction.mockResolvedValue(1)
    actions.loadNotificationsAction.mockResolvedValue({
      status: "success",
      notifications: [unread, read],
      hasMore: false,
      unreadCount: 1,
    })
    actions.markNotificationReadAction.mockResolvedValue({ status: "success" })
    actions.markAllNotificationsReadAction.mockResolvedValue({ status: "success" })
  })

  it("mostra o ponto de não lidas e abre o painel agrupado por dia", async () => {
    renderBell()
    const dialog = await openPanel()

    expect(within(dialog).getByText("Notificações")).toBeInTheDocument()
    expect(within(dialog).getByText("1 não lida")).toBeInTheDocument()
    expect(await within(dialog).findByText("Hoje")).toBeInTheDocument()
    expect(within(dialog).getByText("Novo agendamento")).toBeInTheDocument()
    expect(within(dialog).getByText("Agendamento cancelado")).toBeInTheDocument()
    expect(actions.loadNotificationsAction).toHaveBeenCalledWith("all", 1)
  })

  it("marca uma notificação como lida ao clicar", async () => {
    renderBell()
    const dialog = await openPanel()

    await userEvent.click(await within(dialog).findByRole("button", { name: /Novo agendamento.*Marcar como lida/ }))

    expect(actions.markNotificationReadAction).toHaveBeenCalledWith(unread.id)
    expect(within(dialog).getByText("Nenhuma não lida")).toBeInTheDocument()
    expect(within(dialog).queryByRole("button", { name: /Marcar como lida/ })).not.toBeInTheDocument()
  })

  it("desfaz a leitura e avisa quando a API falha", async () => {
    actions.markNotificationReadAction.mockResolvedValue({ status: "error", message: "Sem conexão." })
    renderBell()
    const dialog = await openPanel()

    await userEvent.click(await within(dialog).findByRole("button", { name: /Novo agendamento.*Marcar como lida/ }))

    // Toasts de erro também são repetidos num aviso para leitores de tela.
    expect((await screen.findAllByText("Não foi possível marcar como lida")).length).toBeGreaterThan(0)
    expect(within(dialog).getByText("1 não lida")).toBeInTheDocument()
  })

  it("marca todas como lidas", async () => {
    renderBell()
    const dialog = await openPanel()
    await within(dialog).findByText("Novo agendamento")

    await userEvent.click(within(dialog).getByRole("button", { name: "Marcar todas como lidas" }))

    expect(actions.markAllNotificationsReadAction).toHaveBeenCalled()
    expect(within(dialog).getByText("Nenhuma não lida")).toBeInTheDocument()
    expect(within(dialog).getByRole("button", { name: "Marcar todas como lidas" })).toBeDisabled()
  })

  it("filtra só as não lidas", async () => {
    renderBell()
    const dialog = await openPanel()
    await within(dialog).findByText("Novo agendamento")

    actions.loadNotificationsAction.mockResolvedValue({
      status: "success",
      notifications: [],
      hasMore: false,
      unreadCount: 0,
    })
    await userEvent.click(within(dialog).getByRole("button", { name: /Não lidas/ }))

    expect(actions.loadNotificationsAction).toHaveBeenLastCalledWith("unread", 1)
    expect(await within(dialog).findByText("Tudo em dia")).toBeInTheDocument()
    await waitFor(() => expect(within(dialog).getByRole("button", { name: /Não lidas/ })).toHaveAttribute("aria-pressed", "true"))
  })
})
