import { describe, expect, it } from "vitest"

import {
  billingHref,
  isWholeMonth,
  maxDateTo,
  minDateFrom,
  parseBillingPeriod,
  presetOf,
  presetPeriod,
  reportHref,
  todayInTimeZone,
} from "./billing-period"

const TODAY = "2026-05-14" // quinta-feira

describe("presetPeriod", () => {
  it("hoje vai de hoje a hoje", () => {
    expect(presetPeriod("today", TODAY)).toEqual({ dateFrom: TODAY, dateTo: TODAY })
  })

  it("semana vai de segunda a domingo", () => {
    expect(presetPeriod("week", TODAY)).toEqual({ dateFrom: "2026-05-11", dateTo: "2026-05-17" })
    // Domingo ainda pertence à semana iniciada na segunda anterior.
    expect(presetPeriod("week", "2026-05-17")).toEqual({ dateFrom: "2026-05-11", dateTo: "2026-05-17" })
    expect(presetPeriod("week", "2026-05-11")).toEqual({ dateFrom: "2026-05-11", dateTo: "2026-05-17" })
  })

  it("mês vai do dia 1º ao último dia, inclusive em fevereiro bissexto", () => {
    expect(presetPeriod("month", TODAY)).toEqual({ dateFrom: "2026-05-01", dateTo: "2026-05-31" })
    expect(presetPeriod("month", "2028-02-10")).toEqual({ dateFrom: "2028-02-01", dateTo: "2028-02-29" })
    expect(presetPeriod("month", "2026-12-31")).toEqual({ dateFrom: "2026-12-01", dateTo: "2026-12-31" })
  })
})

describe("presetOf", () => {
  it("reconhece os atalhos e marca o resto como personalizado", () => {
    expect(presetOf({ dateFrom: "2026-05-01", dateTo: "2026-05-31" }, TODAY)).toBe("month")
    expect(presetOf({ dateFrom: TODAY, dateTo: TODAY }, TODAY)).toBe("today")
    expect(presetOf({ dateFrom: "2026-05-11", dateTo: "2026-05-17" }, TODAY)).toBe("week")
    expect(presetOf({ dateFrom: "2026-04-01", dateTo: "2026-04-30" }, TODAY)).toBe("custom")
  })
})

describe("isWholeMonth", () => {
  it("só aceita do dia 1º ao último do mesmo mês", () => {
    expect(isWholeMonth({ dateFrom: "2026-04-01", dateTo: "2026-04-30" })).toBe(true)
    expect(isWholeMonth({ dateFrom: "2026-04-01", dateTo: "2026-04-29" })).toBe(false)
    expect(isWholeMonth({ dateFrom: "2026-04-01", dateTo: "2026-05-31" })).toBe(false)
  })
})

describe("parseBillingPeriod", () => {
  it("usa o mês atual sem datas ou com datas inválidas", () => {
    const month = { dateFrom: "2026-05-01", dateTo: "2026-05-31" }
    expect(parseBillingPeriod({}, TODAY)).toEqual(month)
    expect(parseBillingPeriod({ inicio: "2026-02-30", fim: "ontem" }, TODAY)).toEqual(month)
  })

  it("troca as pontas de um período invertido", () => {
    expect(parseBillingPeriod({ inicio: "2026-05-20", fim: "2026-05-02" }, TODAY)).toEqual({
      dateFrom: "2026-05-02",
      dateTo: "2026-05-20",
    })
  })

  it("corta períodos acima de 366 dias", () => {
    expect(parseBillingPeriod({ inicio: "2025-01-01", fim: "2026-12-31" }, TODAY)).toEqual({
      dateFrom: "2025-01-01",
      dateTo: "2026-01-01",
    })
  })
})

describe("limites do período", () => {
  it("permite no máximo 366 dias, contando os dois", () => {
    expect(maxDateTo("2026-01-01")).toBe("2027-01-01")
    expect(minDateFrom("2027-01-01")).toBe("2026-01-01")
  })
})

describe("endereços", () => {
  it("deixa o mês atual fora da URL da tela", () => {
    expect(billingHref({ dateFrom: "2026-05-01", dateTo: "2026-05-31" }, TODAY)).toBe("/faturamento")
    expect(billingHref({ dateFrom: TODAY, dateTo: TODAY }, TODAY)).toBe("/faturamento?inicio=2026-05-14&fim=2026-05-14")
  })

  it("leva sempre as datas para o PDF", () => {
    expect(reportHref({ dateFrom: "2026-05-01", dateTo: "2026-05-31" })).toBe(
      "/faturamento/relatorio?inicio=2026-05-01&fim=2026-05-31"
    )
  })
})

describe("todayInTimeZone", () => {
  it("usa o fuso do estabelecimento", () => {
    // 02:00 UTC do dia 15 ainda é dia 14 em São Paulo.
    expect(todayInTimeZone(new Date("2026-05-15T02:00:00Z"))).toBe("2026-05-14")
  })
})
