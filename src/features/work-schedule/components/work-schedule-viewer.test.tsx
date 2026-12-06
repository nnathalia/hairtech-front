import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it } from "vitest"

import type { Professional } from "@/features/professionals"

import { WorkScheduleViewer } from "./work-schedule-viewer"

const MONDAY: Professional["workSchedule"][number] = {
  dayOfWeek: "MONDAY",
  dayName: "Segunda-feira",
  dayShortName: "Seg",
  defaultTimeRanges: [{ startTime: "08:00", endTime: "18:00" }],
  customHours: true,
  timeRanges: [{ startTime: "09:00", endTime: "12:00" }],
  startTime: "09:00",
  endTime: "12:00",
}

function professional(id: string, name: string, workSchedule: Professional["workSchedule"] = []): Professional {
  return { id, userId: `u-${id}`, name, specialties: [], workDays: workSchedule.map((day) => day.dayOfWeek), workSchedule }
}

const PROFESSIONALS = [professional("p1", "Nazeera Ibrahim", [MONDAY]), professional("p2", "James Kent")]

describe("WorkScheduleViewer · consulta da jornada (tela 09, RF17)", () => {
  it("a Recepcionista consulta a jornada de qualquer profissional, sem ações de edição", async () => {
    const user = userEvent.setup()
    render(<WorkScheduleViewer professionals={PROFESSIONALS} viewerRole="RECEPTIONIST" />)

    expect(screen.getByText(/somente consulta, para escolher o profissional do agendamento/i)).toBeInTheDocument()
    expect(screen.getByRole("button", { name: /nazeera ibrahim/i })).toHaveAttribute("aria-current", "true")

    await user.click(screen.getByRole("button", { name: /james kent/i }))
    expect(screen.getByRole("button", { name: /james kent/i })).toHaveAttribute("aria-current", "true")

    // Só a lista de profissionais é clicável: nada de salvar, editar ou excluir.
    const buttons = screen.getAllByRole("button").map((button) => button.textContent ?? "")
    expect(buttons.every((text) => /nazeera ibrahim|james kent/i.test(text))).toBe(true)
    expect(screen.queryByRole("textbox")).not.toBeInTheDocument()
  })

  it("orienta cada perfil quando não há profissionais", () => {
    const { rerender } = render(<WorkScheduleViewer professionals={[]} viewerRole="ADMIN" />)
    expect(screen.getByText(/cadastre profissionais em usuários/i)).toBeInTheDocument()

    rerender(<WorkScheduleViewer professionals={[]} viewerRole="RECEPTIONIST" />)
    expect(screen.getByText(/peça ao administrador/i)).toBeInTheDocument()
  })
})
