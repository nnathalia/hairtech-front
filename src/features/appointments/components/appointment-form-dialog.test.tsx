import * as React from "react"
import { render, screen, waitFor, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { beforeEach, describe, expect, it, vi } from "vitest"

import { Toaster } from "@/shared/components/ui/toast"

import type { AgendaProfessional, Appointment } from "../types/appointment"
import { makeAppointment } from "../utils/test-appointment"
import { AppointmentDialogProvider, useAppointmentDialog, type AppointmentPreset } from "./appointment-dialog-context"
import { AppointmentFormDialog } from "./appointment-form-dialog"

const actions = vi.hoisted(() => ({
  loadSlotsAction: vi.fn(),
  createAppointmentAction: vi.fn(),
  updateAppointmentAction: vi.fn(),
}))
vi.mock("../actions/appointment-actions", () => actions)

const CUSTOMER = { id: "c1", name: "Mariana Costa", phone: "11987654321" }
const COLORING = { id: "s1", name: "Coloração", specialtyId: "colorista", durationMinutes: 120, price: 220, active: true }
const CUT = { id: "s2", name: "Corte Feminino", specialtyId: "cabeleireira", durationMinutes: 60, price: 80, active: true }
const INACTIVE = { id: "s3", name: "Escova antiga", specialtyId: "colorista", durationMinutes: 30, price: 40, active: false }

function professional(id: string, name: string, specialtyIds: string[]): AgendaProfessional {
  return { id, name, specialtyIds, workDays: [1, 2, 3, 4, 5, 6], hours: {} }
}
const NAZEERA = professional("p1", "Nazeera Ibrahim", ["colorista"])
const JAMES = professional("p2", "James Kent", ["cabeleireira"])

const SLOTS = {
  date: "2026-06-12",
  durationMinutes: 120,
  workDay: true,
  timeRanges: [{ startTime: "09:00", endTime: "18:00" }],
  slots: [
    { startTime: "09:00", endTime: "11:00", available: false },
    { startTime: "13:00", endTime: "15:00", available: true },
    { startTime: "13:30", endTime: "15:30", available: true },
  ],
}

/** Abre o modal ao montar, como o botão do cabeçalho ou o detalhe fariam. */
function Opener({ preset, appointment }: { preset?: AppointmentPreset; appointment?: Appointment }) {
  const { openCreate, openEdit } = useAppointmentDialog()
  const opened = React.useRef(false)
  React.useEffect(() => {
    if (opened.current) return
    opened.current = true
    if (appointment) openEdit(appointment)
    else openCreate(preset)
  }, [appointment, preset, openCreate, openEdit])
  return null
}

function renderDialog(options: { preset?: AppointmentPreset; appointment?: Appointment } = {}) {
  const onSaved = vi.fn()
  render(
    <Toaster>
      <AppointmentDialogProvider>
        <Opener {...options} />
        <AppointmentFormDialog
          customers={[CUSTOMER]}
          services={[COLORING, CUT, INACTIVE]}
          professionals={[NAZEERA, JAMES]}
          today="2026-06-10"
          defaultDate="2026-06-12"
          defaultProfessionalId={null}
          onSaved={onSaved}
        />
      </AppointmentDialogProvider>
    </Toaster>
  )
  return { onSaved }
}

async function choose(user: ReturnType<typeof userEvent.setup>, label: RegExp, option: string) {
  await user.click(screen.getByRole("combobox", { name: label }))
  await user.click(await screen.findByRole("option", { name: new RegExp(option) }))
}

describe("AppointmentFormDialog · novo agendamento (tela 19)", () => {
  beforeEach(() => {
    Object.values(actions).forEach((action) => action.mockReset())
    actions.loadSlotsAction.mockResolvedValue({ status: "success", data: SLOTS })
  })

  it("cria com o cliente vindo do perfil, o serviço, o profissional habilitado e um horário livre", async () => {
    const user = userEvent.setup()
    const created = makeAppointment({ date: "2026-06-12", startTime: "13:00", endTime: "15:00" })
    actions.createAppointmentAction.mockResolvedValue({ status: "success", appointment: created })
    const { onSaved } = renderDialog({ preset: { customerId: "c1" } })

    expect(await screen.findByRole("dialog", { name: "Novo agendamento" })).toBeInTheDocument()
    expect(screen.getByRole("combobox", { name: /cliente/i })).toHaveValue("Mariana Costa")

    // Serviço inativo não é oferecido.
    await user.click(screen.getByRole("combobox", { name: /serviço/i }))
    expect(screen.queryByRole("option", { name: /escova antiga/i })).not.toBeInTheDocument()
    await user.click(screen.getByRole("option", { name: /coloração/i }))

    // Só quem tem a especialidade do serviço aparece.
    await user.click(screen.getByRole("combobox", { name: /profissional/i }))
    expect(screen.queryByRole("option", { name: /james kent/i })).not.toBeInTheDocument()
    await user.click(screen.getByRole("option", { name: /nazeera ibrahim/i }))

    await waitFor(() =>
      expect(actions.loadSlotsAction).toHaveBeenCalledWith({
        professionalId: "p1",
        serviceId: "s1",
        date: "2026-06-12",
        ignoreAppointmentId: undefined,
      })
    )
    expect(await screen.findByRole("button", { name: "09:00 às 11:00, ocupado" })).toBeDisabled()
    await user.click(screen.getByRole("button", { name: "13:00 às 15:00" }))
    expect(screen.getByText("Sex, 12 jun 2026 · 13:00 – 15:00")).toBeInTheDocument()

    await user.click(screen.getByRole("button", { name: /criar agendamento/i }))

    await waitFor(() => expect(onSaved).toHaveBeenCalledWith(created, "create"))
    expect(actions.createAppointmentAction).toHaveBeenCalledWith({
      customerId: "c1",
      serviceId: "s1",
      professionalId: "p1",
      date: "2026-06-12",
      startTime: "13:00",
      notes: "",
    })
    expect(await screen.findByText("Agendamento criado")).toBeInTheDocument()
  })

  it("pede os campos que faltam antes de enviar", async () => {
    const user = userEvent.setup()
    renderDialog()

    await user.click(await screen.findByRole("button", { name: /criar agendamento/i }))

    expect(screen.getByText("Selecione o cliente.")).toBeInTheDocument()
    expect(screen.getByText("Selecione o serviço.")).toBeInTheDocument()
    expect(screen.getByText("Selecione o profissional.")).toBeInTheDocument()
    expect(screen.getByText("Escolha um horário disponível.")).toBeInTheDocument()
    expect(actions.createAppointmentAction).not.toHaveBeenCalled()
  })

  it("horário ocupado por outra pessoa: avisa e recarrega os horários", async () => {
    const user = userEvent.setup()
    actions.createAppointmentAction.mockResolvedValue({
      status: "error",
      field: "slot",
      message: "Este horário acabou de ser ocupado. Escolha outro horário.",
    })
    renderDialog({ preset: { customerId: "c1", professionalId: "p1" } })

    await choose(user, /serviço/i, "Coloração")
    await user.click(await screen.findByRole("button", { name: "13:30 às 15:30" }))
    await user.click(screen.getByRole("button", { name: /criar agendamento/i }))

    expect(await screen.findByText("Este horário acabou de ser ocupado. Escolha outro horário.")).toBeInTheDocument()
    await waitFor(() => expect(actions.loadSlotsAction).toHaveBeenCalledTimes(2))
    expect(screen.getByRole("dialog")).toBeInTheDocument()
  })
})

describe("AppointmentFormDialog · editar e reagendar (tela 20c)", () => {
  beforeEach(() => {
    Object.values(actions).forEach((action) => action.mockReset())
    actions.loadSlotsAction.mockResolvedValue({ status: "success", data: SLOTS })
  })

  it("mantém o cliente fixo e envia só o que mudou", async () => {
    const user = userEvent.setup()
    const appointment = makeAppointment({
      service: { id: "s1", name: "Coloração" },
      professional: { id: "p1", name: "Nazeera Ibrahim" },
      date: "2026-06-12",
      startTime: "13:00",
      endTime: "15:00",
      status: "CONFIRMED",
    })
    const updated = { ...appointment, startTime: "13:30", endTime: "15:30" }
    actions.updateAppointmentAction.mockResolvedValue({ status: "success", appointment: updated })
    const { onSaved } = renderDialog({ appointment })

    const dialog = await screen.findByRole("dialog", { name: "Editar agendamento" })
    expect(within(dialog).queryByRole("combobox", { name: /cliente/i })).not.toBeInTheDocument()
    expect(within(dialog).getByText("Mariana Costa")).toBeInTheDocument()

    // O horário atual fica selecionado (e reservado para ele).
    expect(await screen.findByRole("button", { name: "13:00 às 15:00" })).toHaveAttribute("aria-pressed", "true")
    expect(actions.loadSlotsAction).toHaveBeenCalledWith(
      expect.objectContaining({ ignoreAppointmentId: appointment.id })
    )

    await user.click(screen.getByRole("button", { name: "13:30 às 15:30" }))
    await user.click(screen.getByRole("button", { name: /salvar alterações/i }))

    await waitFor(() => expect(onSaved).toHaveBeenCalledWith(updated, "edit"))
    expect(actions.updateAppointmentAction).toHaveBeenCalledWith({
      appointmentId: appointment.id,
      changes: { startTime: "13:30" },
    })
  })

  it("troca o serviço (RF21-NF03): só oferece ativos, refaz profissional e horário e envia o serviceId", async () => {
    const user = userEvent.setup()
    const appointment = makeAppointment({
      service: { id: "s1", name: "Coloração" },
      professional: { id: "p1", name: "Nazeera Ibrahim" },
      date: "2026-06-12",
      startTime: "13:00",
      endTime: "15:00",
      status: "SCHEDULED",
    })
    const updated = { ...appointment, service: { id: "s2", name: "Corte Feminino" } }
    actions.updateAppointmentAction.mockResolvedValue({ status: "success", appointment: updated })
    renderDialog({ appointment })

    const dialog = await screen.findByRole("dialog", { name: "Editar agendamento" })
    const serviceBox = within(dialog).getByRole("combobox", { name: /serviço/i })
    expect(serviceBox).toHaveValue("Coloração")

    // Serviço inativo não vira novo serviço.
    await user.click(serviceBox)
    expect(screen.queryByRole("option", { name: /escova antiga/i })).not.toBeInTheDocument()
    await user.click(screen.getByRole("option", { name: /corte feminino/i }))

    // A profissional atual não tem a especialidade do novo serviço: precisa escolher outro.
    expect(screen.getByRole("combobox", { name: /profissional/i })).toHaveValue("")
    await choose(user, /profissional/i, "James Kent")
    await waitFor(() =>
      expect(actions.loadSlotsAction).toHaveBeenLastCalledWith({
        professionalId: "p2",
        serviceId: "s2",
        date: "2026-06-12",
        ignoreAppointmentId: appointment.id,
      })
    )
    await user.click(await screen.findByRole("button", { name: "13:30 às 15:30" }))
    // O resumo passa a usar o preço do novo serviço.
    expect(screen.getByText("R$ 80,00")).toBeInTheDocument()

    await user.click(screen.getByRole("button", { name: /salvar alterações/i }))

    await waitFor(() =>
      expect(actions.updateAppointmentAction).toHaveBeenCalledWith({
        appointmentId: appointment.id,
        changes: { serviceId: "s2", professionalId: "p2", startTime: "13:30" },
      })
    )
  })

  it("mantém na lista o serviço atual mesmo inativo, para não obrigar a trocá-lo", async () => {
    const user = userEvent.setup()
    const appointment = makeAppointment({
      service: { id: "s3", name: "Escova antiga" },
      professional: { id: "p1", name: "Nazeera Ibrahim" },
      date: "2026-06-12",
      startTime: "13:00",
      endTime: "13:30",
      status: "CONFIRMED",
    })
    renderDialog({ appointment })

    const dialog = await screen.findByRole("dialog", { name: "Editar agendamento" })
    await user.click(within(dialog).getByRole("combobox", { name: /serviço/i }))
    expect(screen.getByRole("option", { name: /escova antiga/i })).toBeInTheDocument()
  })
})
