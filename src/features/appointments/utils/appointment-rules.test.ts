import { describe, expect, it } from "vitest"

import {
  appointmentActions,
  appointmentProgress,
  currentAppointment,
  nextAppointment,
  summarizeDay,
} from "./appointment-rules"
import { makeAppointment } from "./test-appointment"

const TODAY = "2026-06-12"

describe("ações do detalhe do agendamento", () => {
  it("agendado: a recepção confirma, edita e cancela (tela 20a)", () => {
    expect(appointmentActions(makeAppointment(), { role: "RECEPTIONIST", today: TODAY })).toEqual({
      primary: "confirm",
      secondary: ["edit", "cancel"],
    })
  })

  it("confirmado: inicia só no dia do agendamento (tela 20b)", () => {
    const confirmed = makeAppointment({ status: "CONFIRMED" })
    expect(appointmentActions(confirmed, { role: "ADMIN", today: TODAY })).toEqual({
      primary: "start",
      secondary: ["edit", "cancel"],
    })
    expect(appointmentActions(confirmed, { role: "ADMIN", today: "2026-06-11" }).primary).toBeNull()
  })

  it("em andamento: conclui ou marca não compareceu (tela 20)", () => {
    expect(appointmentActions(makeAppointment({ status: "IN_PROGRESS" }), { role: "PROFESSIONAL", today: TODAY })).toEqual({
      primary: "complete",
      secondary: ["no_show"],
    })
  })

  it("o Profissional não confirma, não edita e não cancela", () => {
    expect(appointmentActions(makeAppointment(), { role: "PROFESSIONAL", today: TODAY })).toEqual({
      primary: null,
      secondary: [],
    })
    expect(appointmentActions(makeAppointment({ status: "CONFIRMED" }), { role: "PROFESSIONAL", today: TODAY })).toEqual({
      primary: "start",
      secondary: [],
    })
  })

  it.each(["COMPLETED", "CANCELED", "NO_SHOW"] as const)("%s é final: nenhuma ação", (status) => {
    expect(appointmentActions(makeAppointment({ status }), { role: "ADMIN", today: TODAY })).toEqual({
      primary: null,
      secondary: [],
    })
  })
})

describe("resumo do dia (tela 23)", () => {
  const day = [
    makeAppointment({ id: "1", status: "COMPLETED", startTime: "08:30", endTime: "09:00" }),
    makeAppointment({ id: "2", status: "CANCELED", startTime: "10:00", endTime: "10:30" }),
    makeAppointment({ id: "3", status: "IN_PROGRESS", startTime: "13:00", endTime: "15:00" }),
    makeAppointment({ id: "4", status: "SCHEDULED", startTime: "16:00", endTime: "16:40" }),
    makeAppointment({ id: "5", status: "CONFIRMED", startTime: "14:30", endTime: "15:10" }),
  ]

  it("conta por status", () => {
    expect(summarizeDay(day)).toEqual({ total: 5, completed: 1, toConfirm: 1, inProgress: 1, canceled: 1 })
  })

  it("acha o atendimento em andamento e o próximo a começar", () => {
    expect(currentAppointment(day)?.id).toBe("3")
    expect(nextAppointment(day, 14 * 60 + 10)?.id).toBe("5")
    expect(nextAppointment(day, 16 * 60 + 1)).toBeNull()
  })

  it("calcula o andamento entre 0 e 1", () => {
    const current = day[2]
    expect(appointmentProgress(current, 14 * 60)).toBe(0.5)
    expect(appointmentProgress(current, 12 * 60)).toBe(0)
    expect(appointmentProgress(current, 16 * 60)).toBe(1)
  })
})
