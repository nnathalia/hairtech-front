import { render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { beforeEach, describe, expect, it, vi } from "vitest"

import type { UserRole } from "@/features/auth/types/auth"
import { Toaster } from "@/shared/components/ui/toast"

import type { Appointment } from "../types/appointment"
import { makeAppointment } from "../utils/test-appointment"
import { AppointmentDetailSheet } from "./appointment-detail-sheet"

const actions = vi.hoisted(() => ({ changeAppointmentStatusAction: vi.fn() }))
vi.mock("../actions/appointment-actions", () => actions)

const TODAY = "2026-06-12"

function renderSheet(appointment: Appointment, role: UserRole = "RECEPTIONIST") {
  const handlers = { onClose: vi.fn(), onEdit: vi.fn(), onChanged: vi.fn() }
  render(
    <Toaster>
      <AppointmentDetailSheet appointment={appointment} role={role} today={TODAY} {...handlers} />
    </Toaster>
  )
  return handlers
}

describe("AppointmentDetailSheet", () => {
  beforeEach(() => actions.changeAppointmentStatusAction.mockReset())

  it("mostra serviço, valor, cliente, profissional, data e observações", () => {
    renderSheet(makeAppointment({ notes: "Prefere a franja mais curta." }))

    expect(screen.getByText("Coloração completa")).toBeInTheDocument()
    expect(screen.getByText("R$ 250,00")).toBeInTheDocument()
    expect(screen.getByText("120 minutos de atendimento")).toBeInTheDocument()
    expect(screen.getByText("· (11) 98765-4321")).toBeInTheDocument()
    expect(screen.getByText("Sexta, 12 de junho · 14:00 - 16:00")).toBeInTheDocument()
    expect(screen.getByText("Prefere a franja mais curta.")).toBeInTheDocument()
  })

  it("agendado: confirma (tela 20a)", async () => {
    const user = userEvent.setup()
    const confirmed = makeAppointment({ status: "CONFIRMED" })
    actions.changeAppointmentStatusAction.mockResolvedValue({ status: "success", appointment: confirmed })
    const { onChanged } = renderSheet(makeAppointment())

    await user.click(screen.getByRole("button", { name: /confirmar agendamento/i }))

    await waitFor(() => expect(onChanged).toHaveBeenCalledWith(confirmed))
    expect(actions.changeAppointmentStatusAction).toHaveBeenCalledWith(confirmed.id, "CONFIRMED")
    expect(await screen.findByText("Agendamento confirmado")).toBeInTheDocument()
  })

  it("cancelar pede confirmação antes (tela 21)", async () => {
    const user = userEvent.setup()
    actions.changeAppointmentStatusAction.mockResolvedValue({
      status: "success",
      appointment: makeAppointment({ status: "CANCELED" }),
    })
    renderSheet(makeAppointment({ status: "CONFIRMED" }))

    await user.click(screen.getByRole("button", { name: /^cancelar$/i }))
    expect(await screen.findByRole("alertdialog", { name: "Cancelar este agendamento?" })).toBeInTheDocument()
    expect(screen.getByText("Sex, 12 jun · 14:00 - 16:00 · Kenji Kishimoto")).toBeInTheDocument()
    expect(actions.changeAppointmentStatusAction).not.toHaveBeenCalled()

    await user.click(screen.getByRole("button", { name: /sim, cancelar/i }))
    await waitFor(() =>
      expect(actions.changeAppointmentStatusAction).toHaveBeenCalledWith(expect.any(String), "CANCELED")
    )
  })

  it("em andamento: conclui ou marca não compareceu (tela 20)", () => {
    renderSheet(makeAppointment({ status: "IN_PROGRESS" }), "PROFESSIONAL")

    expect(screen.getByRole("button", { name: /concluir atendimento/i })).toBeInTheDocument()
    expect(screen.getByRole("button", { name: /não compareceu/i })).toBeInTheDocument()
    expect(screen.queryByRole("button", { name: /editar/i })).not.toBeInTheDocument()
  })

  it("mostra o erro da API sem fechar", async () => {
    const user = userEvent.setup()
    actions.changeAppointmentStatusAction.mockResolvedValue({
      status: "error",
      message: "O atendimento só pode ser iniciado manualmente no dia do agendamento",
    })
    const { onChanged } = renderSheet(makeAppointment({ status: "CONFIRMED" }))

    await user.click(screen.getByRole("button", { name: /iniciar atendimento/i }))

    // O toast aparece (e é anunciado para leitores de tela).
    expect(
      await screen.findAllByText("O atendimento só pode ser iniciado manualmente no dia do agendamento")
    ).not.toHaveLength(0)
    expect(onChanged).not.toHaveBeenCalled()
  })
})
