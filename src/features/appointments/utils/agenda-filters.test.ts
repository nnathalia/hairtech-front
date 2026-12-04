import { describe, expect, it } from "vitest"

import { agendaHref, agendaPeriod, parseAgendaFilters, parseCustomerParam, shiftDate } from "./agenda-filters"

const TODAY = "2026-06-12"
const PROFESSIONAL = "d5a1c9e2-7b3f-4c8d-9e6a-2f4b8c1d3e5a"

describe("filtros da agenda na URL", () => {
  it("sem parâmetros, abre hoje na linha do tempo com todos os profissionais", () => {
    expect(parseAgendaFilters({}, TODAY)).toEqual({ date: TODAY, view: "linha", professionalId: "ALL" })
  })

  it("lê dia, visão e profissional", () => {
    expect(
      parseAgendaFilters({ dia: "2026-06-15", visao: "semana", profissional: PROFESSIONAL.toUpperCase() }, TODAY)
    ).toEqual({ date: "2026-06-15", view: "semana", professionalId: PROFESSIONAL })
  })

  it("ignora valores inválidos", () => {
    expect(parseAgendaFilters({ dia: "2026-02-30", visao: "mes", profissional: "123" }, TODAY)).toEqual({
      date: TODAY,
      view: "linha",
      professionalId: "ALL",
    })
  })

  it("lê o cliente vindo do perfil", () => {
    expect(parseCustomerParam({ cliente: PROFESSIONAL })).toBe(PROFESSIONAL)
    expect(parseCustomerParam({ cliente: "x" })).toBeNull()
  })

  it("monta o endereço só com o que difere do padrão", () => {
    const filters = parseAgendaFilters({}, TODAY)
    expect(agendaHref(filters, TODAY)).toBe("/")
    expect(agendaHref(filters, TODAY, { view: "colunas", date: "2026-06-13" })).toBe("/?dia=2026-06-13&visao=colunas")
    expect(agendaHref(filters, TODAY, { professionalId: PROFESSIONAL })).toBe(`/?profissional=${PROFESSIONAL}`)
  })

  it("consulta o dia, ou a semana de segunda a domingo", () => {
    expect(agendaPeriod({ date: TODAY, view: "colunas", professionalId: "ALL" })).toEqual({
      dateFrom: TODAY,
      dateTo: TODAY,
    })
    expect(agendaPeriod({ date: TODAY, view: "semana", professionalId: "ALL" })).toEqual({
      dateFrom: "2026-06-08",
      dateTo: "2026-06-14",
    })
  })

  it("avança um dia, ou uma semana na visão semanal", () => {
    expect(shiftDate({ date: TODAY, view: "linha", professionalId: "ALL" }, 1)).toBe("2026-06-13")
    expect(shiftDate({ date: TODAY, view: "semana", professionalId: "ALL" }, -1)).toBe("2026-06-05")
  })
})
