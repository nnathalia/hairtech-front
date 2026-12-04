import { render, screen, waitFor, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { beforeEach, describe, expect, it, vi } from "vitest"

import type { WorkScheduleDay } from "@/features/users"
import { Toaster } from "@/shared/components/ui/toast"

import { MyWorkScheduleEditor } from "./my-work-schedule-editor"

const actions = vi.hoisted(() => ({ saveMyWorkScheduleAction: vi.fn() }))
vi.mock("../actions/work-schedule-actions", () => actions)

const shift = [
  { startTime: "08:00", endTime: "12:00" },
  { startTime: "13:00", endTime: "18:00" },
]
const morning = { startTime: "09:00", endTime: "12:00" }
const afternoon = { startTime: "13:00", endTime: "19:00" }

function day(dayOfWeek: WorkScheduleDay["dayOfWeek"], custom: WorkScheduleDay["timeRanges"] | null): WorkScheduleDay {
  const timeRanges = custom ?? shift
  return {
    dayOfWeek,
    dayName: dayOfWeek,
    dayShortName: dayOfWeek,
    defaultTimeRanges: shift,
    customHours: custom !== null,
    timeRanges,
    startTime: timeRanges[0].startTime,
    endTime: timeRanges.at(-1)!.endTime,
  }
}

const schedule = [day("MONDAY", [morning, afternoon]), day("TUESDAY", null)]

function renderEditor() {
  return render(
    <Toaster>
      <MyWorkScheduleEditor name="Nazeera Ibrahim" initialSchedule={schedule} />
    </Toaster>
  )
}

function dayList(label: string) {
  return screen.getByRole("list", { name: label })
}

describe("MyWorkScheduleEditor", () => {
  beforeEach(() => actions.saveMyWorkScheduleAction.mockReset())

  it("mostra as faixas dos dias autorizados, o turno padrão e a folga", () => {
    renderEditor()

    expect(screen.getByRole("heading", { name: "Nazeera Ibrahim" })).toBeInTheDocument()
    expect(within(dayList("Segunda")).getByText("09:00 – 12:00")).toBeInTheDocument()
    expect(within(dayList("Terça")).getByText("08:00 – 12:00")).toBeInTheDocument()
    expect(screen.getByText("Turno padrão")).toBeInTheDocument()
    expect(screen.getAllByText("Folga")).toHaveLength(5)
    expect(screen.getByRole("button", { name: /salvar jornada/i })).toBeDisabled()
  })

  it("salva só os dias alterados", async () => {
    const user = userEvent.setup()
    const saved = day("MONDAY", [morning])
    actions.saveMyWorkScheduleAction.mockResolvedValue({ status: "success", saved: [saved] })
    renderEditor()

    await user.click(screen.getByRole("button", { name: "Remover faixa 13:00 – 19:00 de segunda" }))
    const save = screen.getByRole("button", { name: /salvar jornada/i })
    expect(save).toBeEnabled()
    await user.click(save)

    expect(actions.saveMyWorkScheduleAction).toHaveBeenCalledWith([{ dayOfWeek: "MONDAY", timeRanges: [morning] }])
    expect(await screen.findByText("Jornada salva")).toBeInTheDocument()
    await waitFor(() => expect(save).toBeDisabled())
  })

  it("mostra os agendamentos em conflito devolvidos pela API", async () => {
    const user = userEvent.setup()
    actions.saveMyWorkScheduleAction.mockResolvedValue({
      status: "conflict",
      saved: [],
      dayLabel: "Segunda",
      message: "Existe 1 agendamento futuro que ficaria fora da jornada do profissional.",
      appointments: [
        {
          id: "a1",
          date: "2026-12-07",
          startTime: "18:30",
          status: "CONFIRMED",
          customer: { name: "Mariana Costa" },
          service: { name: "Coloração completa" },
          professional: { name: "Nazeera Ibrahim" },
        },
      ],
    })
    renderEditor()

    await user.click(screen.getByRole("button", { name: "Remover faixa 13:00 – 19:00 de segunda" }))
    await user.click(screen.getByRole("button", { name: /salvar jornada/i }))

    const alert = await screen.findByRole("alert")
    expect(alert).toHaveTextContent("Segunda: Existe 1 agendamento futuro")
    expect(alert).toHaveTextContent("07/12/2026 às 18:30")
    expect(alert).not.toHaveTextContent("com Nazeera Ibrahim")
  })

  it("remover a última faixa própria faz o dia voltar ao turno padrão ao salvar", async () => {
    const user = userEvent.setup()
    actions.saveMyWorkScheduleAction.mockResolvedValue({ status: "success", saved: [] })
    renderEditor()

    await user.click(screen.getByRole("button", { name: "Remover faixa 09:00 – 12:00 de segunda" }))
    await user.click(screen.getByRole("button", { name: "Remover faixa 13:00 – 19:00 de segunda" }))
    expect(within(dayList("Segunda")).getByText(/ao salvar, o dia volta ao turno padrão/)).toBeInTheDocument()

    await user.click(screen.getByRole("button", { name: /salvar jornada/i }))
    expect(actions.saveMyWorkScheduleAction).toHaveBeenCalledWith([{ dayOfWeek: "MONDAY", timeRanges: [] }])
  })
})
