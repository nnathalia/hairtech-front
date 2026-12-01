import { describe, expect, it } from "vitest"

import {
  addDays,
  isFutureAppointmentsConflict,
  nowInTimeZone,
  parseFutureAppointmentsTotal,
  upcomingAppointments,
  type AppointmentSlot,
} from "./future-appointments"

const API_MESSAGE =
  "Este profissional tem 5 agendamentos futuros (Agendado, Confirmado ou Em andamento) e não pode ser inativado. Cancele ou transfira esses agendamentos antes."

describe("mensagem do 409", () => {
  it("reconhece o bloqueio por atendimentos futuros e lê o total", () => {
    expect(isFutureAppointmentsConflict([API_MESSAGE])).toBe(true)
    expect(parseFutureAppointmentsTotal([API_MESSAGE])).toBe(5)
  })

  it("lê o singular", () => {
    expect(parseFutureAppointmentsTotal(["Este profissional tem 1 agendamento futuro (…)"])).toBe(1)
  })

  it("não confunde com outros 409", () => {
    const other = ["Os dados foram alterados por outra pessoa. Recarregue e tente de novo."]
    expect(isFutureAppointmentsConflict(other)).toBe(false)
    expect(parseFutureAppointmentsTotal(other)).toBeNull()
  })
})

describe("upcomingAppointments", () => {
  const now = { date: "2026-11-30", time: "10:00" }
  const slot = (overrides: Partial<AppointmentSlot>): AppointmentSlot => ({
    date: "2026-11-30",
    startTime: "11:00:00",
    durationMinutes: 60,
    status: "SCHEDULED",
    ...overrides,
  })

  it("conta Agendado e Confirmado que ainda não começaram (inclusive agora)", () => {
    const items = [
      slot({ startTime: "10:00", status: "CONFIRMED" }),
      slot({ startTime: "09:59" }),
      slot({ date: "2026-12-01", startTime: "08:00" }),
    ]
    expect(upcomingAppointments(items, now).map((i) => `${i.date} ${i.startTime}`)).toEqual([
      "2026-11-30 10:00",
      "2026-12-01 08:00",
    ])
  })

  it("ignora cancelados, concluídos e não comparecimentos", () => {
    const items = ["CANCELED", "COMPLETED", "NO_SHOW"].map((status) => slot({ status }))
    expect(upcomingAppointments(items, now)).toEqual([])
  })

  it("Em andamento conta até terminar (fim exclusivo, como na API)", () => {
    const running = slot({ startTime: "09:30", durationMinutes: 45, status: "IN_PROGRESS" })
    const finished = slot({ startTime: "09:00", durationMinutes: 60, status: "IN_PROGRESS" })
    expect(upcomingAppointments([running, finished], now)).toEqual([running])
  })

  it("Em andamento que atravessa a meia-noite ainda conta", () => {
    const lateNight = slot({ date: "2026-11-29", startTime: "23:30", durationMinutes: 60, status: "IN_PROGRESS" })
    expect(upcomingAppointments([lateNight], { date: "2026-11-30", time: "00:15" })).toEqual([lateNight])
  })

  it("ordena pelo início", () => {
    const items = [slot({ startTime: "15:00" }), slot({ startTime: "11:00" })]
    expect(upcomingAppointments(items, now).map((i) => i.startTime)).toEqual(["11:00", "15:00"])
  })
})

describe("datas", () => {
  it("nowInTimeZone usa o fuso informado", () => {
    // 01/12 às 01:00 UTC ainda é 30/11 às 22:00 em São Paulo (UTC−3).
    expect(nowInTimeZone("America/Sao_Paulo", new Date("2026-12-01T01:00:00Z"))).toEqual({
      date: "2026-11-30",
      time: "22:00",
    })
  })

  it("addDays vira mês e ano", () => {
    expect(addDays("2026-12-31", 1)).toBe("2027-01-01")
    expect(addDays("2026-12-01", -1)).toBe("2026-11-30")
  })
})
