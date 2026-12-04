import { describe, expect, it } from "vitest"

import type { AgendaProfessional } from "../types/appointment"
import { gridHours, placeAppointments } from "./agenda-layout"
import { makeAppointment } from "./test-appointment"

const professional: AgendaProfessional = {
  id: "p1",
  name: "Nazeera Ibrahim",
  specialtyIds: [],
  workDays: [5],
  hours: { 5: [{ startTime: "07:30", endTime: "19:00" }] },
}

describe("horas da grade", () => {
  it("mostra das 08:00 às 18:00 quando nada sai do expediente", () => {
    expect(gridHours([makeAppointment()], [], ["2026-06-12"])).toEqual({ startHour: 8, endHour: 18 })
  })

  it("amplia para caber as faixas do profissional no dia", () => {
    expect(gridHours([], [professional], ["2026-06-12"])).toEqual({ startHour: 7, endHour: 19 })
    // Sábado: ele não atende, vale o padrão.
    expect(gridHours([], [professional], ["2026-06-13"])).toEqual({ startHour: 8, endHour: 18 })
  })

  it("amplia para caber um atendimento que termina tarde", () => {
    const late = makeAppointment({ startTime: "18:00", endTime: "19:30" })
    expect(gridHours([late], [], ["2026-06-12"])).toEqual({ startHour: 8, endHour: 20 })
  })
})

describe("atendimentos sobrepostos", () => {
  it("ficam lado a lado só enquanto se sobrepõem", () => {
    const canceled = makeAppointment({ id: "a", startTime: "10:00", endTime: "10:30", status: "CANCELED" })
    const replacement = makeAppointment({ id: "b", startTime: "10:00", endTime: "10:30" })
    const later = makeAppointment({ id: "c", startTime: "10:30", endTime: "11:00" })

    const placed = placeAppointments([later, replacement, canceled])
    const byId = Object.fromEntries(placed.map((item) => [item.appointment.id, item]))

    expect(byId.a.lanes).toBe(2)
    expect(byId.b.lanes).toBe(2)
    expect(new Set([byId.a.lane, byId.b.lane])).toEqual(new Set([0, 1]))
    // Começa quando os outros terminam: volta a ocupar a largura toda.
    expect(byId.c).toMatchObject({ lane: 0, lanes: 1 })
  })
})
