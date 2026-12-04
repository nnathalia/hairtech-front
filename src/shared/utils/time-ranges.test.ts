import { describe, expect, it } from "vitest"

import {
  formatDay,
  formatRange,
  isTimeOfDay,
  parseConflictAppointments,
  sameRanges,
  sortRanges,
  validateRange,
  validateRanges,
} from "./time-ranges"

const morning = { startTime: "09:00", endTime: "12:00" }
const afternoon = { startTime: "13:00", endTime: "18:00" }

describe("isTimeOfDay", () => {
  it("aceita HH:MM em 24 horas", () => {
    expect(isTimeOfDay("00:00")).toBe(true)
    expect(isTimeOfDay("23:59")).toBe(true)
  })

  it("recusa o que a API recusa", () => {
    expect(isTimeOfDay("24:00")).toBe(false)
    expect(isTimeOfDay("8:00")).toBe(false)
    expect(isTimeOfDay("08:60")).toBe(false)
    expect(isTimeOfDay("")).toBe(false)
  })
})

describe("formatRange", () => {
  it("usa o travessão entre início e fim", () => {
    expect(formatRange(morning)).toBe("09:00 – 12:00")
  })
})

describe("sortRanges / sameRanges", () => {
  it("ordena pelo início sem alterar a lista original", () => {
    const ranges = [afternoon, morning]
    expect(sortRanges(ranges)).toEqual([morning, afternoon])
    expect(ranges).toEqual([afternoon, morning])
  })

  it("compara as listas sem depender da ordem", () => {
    expect(sameRanges([afternoon, morning], [morning, afternoon])).toBe(true)
    expect(sameRanges([morning], [morning, afternoon])).toBe(false)
    expect(sameRanges([morning], [{ ...morning, endTime: "12:30" }])).toBe(false)
  })
})

describe("validateRange", () => {
  it("aceita uma faixa válida", () => {
    expect(validateRange(morning)).toBeNull()
  })

  it("exige o formato HH:MM", () => {
    expect(validateRange({ startTime: "", endTime: "12:00" })).toBe("Informe início e fim no formato HH:MM.")
  })

  it("exige o fim depois do início", () => {
    expect(validateRange({ startTime: "12:00", endTime: "12:00" })).toBe("O fim deve ser depois do início.")
    expect(validateRange({ startTime: "13:00", endTime: "12:00" })).toBe("O fim deve ser depois do início.")
  })
})

describe("validateRanges", () => {
  it("aceita faixas separadas ou encostadas", () => {
    expect(validateRanges([afternoon, morning])).toBeNull()
    expect(validateRanges([morning, { startTime: "12:00", endTime: "14:00" }])).toBeNull()
  })

  it("aceita a lista vazia com allowEmpty (dia da jornada volta ao turno padrão)", () => {
    expect(validateRanges([], { allowEmpty: true })).toBeNull()
    expect(validateRanges([morning, { startTime: "11:00", endTime: "14:00" }], { allowEmpty: true })).toBe(
      "As faixas 09:00 – 12:00 e 11:00 – 14:00 se sobrepõem."
    )
  })

  it("exige ao menos uma faixa e no máximo dez", () => {
    expect(validateRanges([])).toBe("Adicione ao menos uma faixa de horário.")
    const eleven = Array.from({ length: 11 }, (_, hour) => ({
      startTime: `${String(hour).padStart(2, "0")}:00`,
      endTime: `${String(hour).padStart(2, "0")}:30`,
    }))
    expect(validateRanges(eleven)).toBe("Use no máximo 10 faixas de horário.")
  })

  it("aponta a faixa inválida", () => {
    expect(validateRanges([{ startTime: "14:00", endTime: "10:00" }])).toBe(
      "14:00 – 10:00: O fim deve ser depois do início."
    )
  })

  it("aponta as faixas sobrepostas em ordem", () => {
    expect(validateRanges([{ startTime: "11:00", endTime: "18:00" }, { startTime: "08:00", endTime: "12:00" }])).toBe(
      "As faixas 08:00 – 12:00 e 11:00 – 18:00 se sobrepõem."
    )
  })
})

describe("parseConflictAppointments", () => {
  const appointment = {
    id: "a1",
    date: "2026-12-07",
    startTime: "18:30",
    status: "SCHEDULED",
    customer: { name: "Ana" },
    service: { name: "Corte" },
    professional: { name: "Bia" },
  }

  it("lê a lista do corpo do 409", () => {
    expect(parseConflictAppointments({ message: "x", appointments: [appointment] })).toEqual([appointment])
  })

  it("ignora corpos e itens fora do formato", () => {
    expect(parseConflictAppointments(undefined)).toEqual([])
    expect(parseConflictAppointments({ message: "x" })).toEqual([])
    expect(parseConflictAppointments({ appointments: "nada" })).toEqual([])
    expect(parseConflictAppointments({ appointments: [null, { id: 1 }, appointment] })).toEqual([appointment])
  })
})

describe("formatDay", () => {
  it("converte a data da API para dd/mm/aaaa", () => {
    expect(formatDay("2026-12-07")).toBe("07/12/2026")
  })
})
