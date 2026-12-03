import { describe, expect, it } from "vitest"

import { auditHref, isCalendarDate, parseAuditFilters, todayInTimeZone, toApiQuery } from "./audit-filters"

const TODAY = "2026-06-12"
const USER_ID = "3f1b2c4d-8e9a-4b7c-9d6e-1a2b3c4d5e6f"

describe("isCalendarDate", () => {
  it("aceita só datas que existem", () => {
    expect(isCalendarDate("2026-06-01")).toBe(true)
    expect(isCalendarDate("2024-02-29")).toBe(true)
    expect(isCalendarDate("2026-02-30")).toBe(false)
    expect(isCalendarDate("01/06/2026")).toBe(false)
    expect(isCalendarDate("")).toBe(false)
  })
})

describe("todayInTimeZone", () => {
  it("usa o dia do fuso do salão, não o UTC", () => {
    // 02:00 UTC do dia 13 ainda é dia 12 em São Paulo (UTC-3).
    expect(todayInTimeZone(new Date("2026-06-13T02:00:00Z"))).toBe("2026-06-12")
  })
})

describe("parseAuditFilters", () => {
  it("sem parâmetros: tudo em Todos e o período do dia 1º até hoje", () => {
    expect(parseAuditFilters({}, TODAY)).toEqual({
      module: "ALL",
      userId: "ALL",
      role: "ALL",
      action: "ALL",
      targetId: "ALL",
      dateFrom: "2026-06-01",
      dateTo: "2026-06-12",
      page: 1,
    })
  })

  it("lê os filtros da URL", () => {
    const filters = parseAuditFilters(
      { modulo: "Clientes", usuario: USER_ID, perfil: "RECEPTIONIST", acao: "Editar", inicio: "2026-05-01", fim: "2026-05-31", pagina: "3" },
      TODAY
    )
    expect(filters).toEqual({
      module: "Clientes",
      userId: USER_ID,
      role: "RECEPTIONIST",
      action: "Editar",
      targetId: "ALL",
      dateFrom: "2026-05-01",
      dateTo: "2026-05-31",
      page: 3,
    })
  })

  it("descarta valores inválidos em vez de mandá-los para a API", () => {
    const filters = parseAuditFilters(
      { usuario: "abc", perfil: "ROOT", inicio: "2026-02-30", fim: "ontem", pagina: "-2" },
      TODAY
    )
    expect(filters).toMatchObject({ userId: "ALL", role: "ALL", dateFrom: "2026-06-01", dateTo: TODAY, page: 1 })
  })

  it("desfaz um período invertido", () => {
    const filters = parseAuditFilters({ inicio: "2026-06-10", fim: "2026-06-02" }, TODAY)
    expect(filters).toMatchObject({ dateFrom: "2026-06-02", dateTo: "2026-06-10" })
  })
})

describe("filtro por registro", () => {
  it("aceita só um UUID e manda como targetId", () => {
    const filters = parseAuditFilters({ registro: USER_ID.toUpperCase() }, TODAY)
    expect(filters.targetId).toBe(USER_ID)
    expect(toApiQuery(filters).get("targetId")).toBe(USER_ID)
    expect(auditHref(filters, TODAY)).toBe(`/auditoria?registro=${USER_ID}`)
    expect(parseAuditFilters({ registro: "123" }, TODAY).targetId).toBe("ALL")
  })
})

describe("toApiQuery", () => {
  it("só envia os filtros escolhidos", () => {
    const query = toApiQuery(parseAuditFilters({ modulo: "Clientes" }, TODAY))
    expect(Object.fromEntries(query)).toEqual({
      page: "1",
      limit: "50",
      dateFrom: "2026-06-01",
      dateTo: "2026-06-12",
      module: "Clientes",
    })
  })
})

describe("auditHref", () => {
  const base = parseAuditFilters({ pagina: "4" }, TODAY)

  it("deixa o padrão fora da URL", () => {
    expect(auditHref(base, TODAY)).toBe("/auditoria")
  })

  it("mudar um filtro volta para a página 1", () => {
    expect(auditHref(base, TODAY, { action: "Criar" })).toBe("/auditoria?acao=Criar")
  })

  it("mantém os filtros ao paginar", () => {
    const filters = parseAuditFilters({ perfil: "ADMIN", inicio: "2026-05-20" }, TODAY)
    expect(auditHref(filters, TODAY, { page: 2 })).toBe("/auditoria?perfil=ADMIN&inicio=2026-05-20&pagina=2")
  })
})
