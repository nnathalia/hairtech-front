import { describe, expect, it } from "vitest"

import {
  comparisonDescription,
  comparisonLabel,
  formatChange,
  formatDayShort,
  formatMoney,
  formatMoneyShort,
  formatPercent,
  periodLabel,
} from "./format"
import { reportFileName } from "./report-file"

const MAY = { dateFrom: "2026-05-01", dateTo: "2026-05-31" }
const APRIL = { dateFrom: "2026-04-01", dateTo: "2026-04-30" }

describe("valores", () => {
  it("formata dinheiro como no protótipo", () => {
    expect(formatMoney(18430)).toBe("R$ 18.430,00")
    expect(formatMoney(114.47)).toBe("R$ 114,47")
    expect(formatMoneyShort(6160)).toBe("R$ 6.160")
    expect(formatMoneyShort(765)).toBe("R$ 765")
  })

  it("formata porcentagens e variações com sinal", () => {
    expect(formatPercent(5.3)).toBe("5,3%")
    expect(formatChange(12.4)).toBe("+12,4%")
    expect(formatChange(-0.9)).toBe("−0,9%")
    expect(formatChange(0)).toBe("0,0%")
    expect(formatChange(19, "")).toBe("+19")
    expect(formatChange(-3, "")).toBe("−3")
  })
})

describe("datas e períodos", () => {
  it("mostra a data dos campos com o mês abreviado", () => {
    expect(formatDayShort("2026-05-01")).toBe("01 mai 2026")
  })

  it("descreve o período no gráfico", () => {
    expect(periodLabel(MAY)).toBe("Maio · 2026")
    expect(periodLabel({ dateFrom: "2026-05-01", dateTo: "2026-05-15" })).toBe("01/05/2026 – 15/05/2026")
    expect(periodLabel({ dateFrom: "2026-05-14", dateTo: "2026-05-14" })).toBe("14/05/2026")
  })

  it("compara com o mês anterior ou com o período anterior", () => {
    expect(comparisonLabel(MAY, APRIL)).toBe("vs. abr")
    expect(comparisonDescription(MAY, APRIL)).toBe("em relação a abril de 2026")
    const half = { dateFrom: "2026-05-01", dateTo: "2026-05-15" }
    const before = { dateFrom: "2026-04-16", dateTo: "2026-04-30" }
    expect(comparisonLabel(half, before)).toBe("vs. período anterior")
    expect(comparisonDescription(half, before)).toBe("em relação ao período anterior (16/04/2026 a 30/04/2026)")
  })
})

describe("reportFileName", () => {
  it("usa o nome do Content-Disposition", () => {
    expect(reportFileName('attachment; filename="faturamento-2026-05-01-a-2026-05-31.pdf"', MAY)).toBe(
      "faturamento-2026-05-01-a-2026-05-31.pdf"
    )
  })

  it("monta o nome sem o cabeçalho ou com um nome suspeito", () => {
    expect(reportFileName(null, MAY)).toBe("faturamento-2026-05-01-a-2026-05-31.pdf")
    expect(reportFileName('attachment; filename="../x.pdf"', MAY)).toBe("faturamento-2026-05-01-a-2026-05-31.pdf")
  })
})
