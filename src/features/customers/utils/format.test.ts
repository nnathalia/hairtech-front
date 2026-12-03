import { describe, expect, it } from "vitest"

import { customerSinceMonth, customerSinceYear, formatCurrency, formatDate, pluralize } from "./format"

describe("formatDate", () => {
  it("usa o mês abreviado sem ponto", () => {
    expect(formatDate("2026-06-05")).toBe("05 jun 2026")
    expect(formatDate("1994-03-14")).toBe("14 mar 1994")
    expect(formatDate("2026-12-31")).toBe("31 dez 2026")
  })
})

describe("cliente desde", () => {
  it("mostra o ano na lista e mês e ano no perfil", () => {
    expect(customerSinceYear("2023-08-10T15:00:00.000Z")).toBe("Cliente desde 2023")
    expect(customerSinceMonth("2026-02-10T15:00:00.000Z")).toBe("Cliente desde fev 2026")
  })

  it("devolve null sem data de cadastro válida", () => {
    expect(customerSinceYear(undefined)).toBeNull()
    expect(customerSinceMonth("")).toBeNull()
    expect(customerSinceMonth("ontem")).toBeNull()
  })

  it("usa o fuso do estabelecimento (UTC-3)", () => {
    // 1º de março às 01:00 UTC ainda é fevereiro em São Paulo.
    expect(customerSinceMonth("2026-03-01T01:00:00.000Z")).toBe("Cliente desde fev 2026")
    expect(customerSinceYear("2026-01-01T02:00:00.000Z")).toBe("Cliente desde 2025")
  })
})

describe("formatCurrency", () => {
  it("formata em reais", () => {
    expect(formatCurrency(220)).toBe("R$ 220,00")
    expect(formatCurrency(1340.5)).toBe("R$ 1.340,50")
  })
})

describe("pluralize", () => {
  it("escolhe singular ou plural", () => {
    expect(pluralize(1, "atendimento", "atendimentos")).toBe("1 atendimento")
    expect(pluralize(5, "atendimento", "atendimentos")).toBe("5 atendimentos")
    expect(pluralize(0, "atendimento", "atendimentos")).toBe("0 atendimentos")
  })
})
