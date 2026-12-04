import { describe, expect, it } from "vitest"

import { bookingDays, endTimeOf, groupSlots, previousBookingDays } from "./booking"
import { formatPhone, formatPrice, shortName, firstName } from "./format"

describe("seletor de datas do agendamento", () => {
  it("sem profissional, oferece de segunda a sábado (pula o domingo)", () => {
    // 2026-06-10 é quarta: qua, qui, sex, sáb, seg.
    expect(bookingDays("2026-06-10", [])).toEqual(["2026-06-10", "2026-06-11", "2026-06-12", "2026-06-13", "2026-06-15"])
  })

  it("oferece só os dias em que o profissional atende", () => {
    // Terças e quintas.
    expect(bookingDays("2026-06-10", [2, 4], 3)).toEqual(["2026-06-11", "2026-06-16", "2026-06-18"])
  })

  it("volta uma página sem passar de hoje", () => {
    expect(previousBookingDays("2026-06-15", [], "2026-06-01")).toBe("2026-06-09")
    expect(previousBookingDays("2026-06-12", [], "2026-06-11")).toBe("2026-06-11")
    expect(previousBookingDays("2026-06-12", [], "2026-06-12")).toBeNull()
  })
})

describe("horários disponíveis", () => {
  it("separa manhã e tarde e esconde grupos vazios", () => {
    const slots = [
      { startTime: "09:00", endTime: "11:00", available: true },
      { startTime: "13:00", endTime: "15:00", available: false },
      { startTime: "18:00", endTime: "20:00", available: true },
    ]
    expect(groupSlots(slots).map(({ label, slots }) => [label, slots.length])).toEqual([
      ["Manhã", 1],
      ["Tarde", 2],
    ])
    expect(groupSlots(slots.slice(1)).map(({ label }) => label)).toEqual(["Tarde"])
  })

  it("calcula o término pela duração", () => {
    expect(endTimeOf("13:00", 120)).toBe("15:00")
    expect(endTimeOf("09:15", 40)).toBe("09:55")
  })
})

describe("formatação", () => {
  it("preço, telefone e nomes", () => {
    expect(formatPrice(220)).toBe("R$ 220,00")
    expect(formatPhone("69994317788")).toBe("(69) 99431-7788")
    expect(formatPhone("6932214455")).toBe("(69) 3221-4455")
    expect(shortName("Rosabelle Wolff")).toBe("Rosabelle W.")
    expect(shortName("Cher")).toBe("Cher")
    expect(firstName("James Kent")).toBe("James")
  })
})
