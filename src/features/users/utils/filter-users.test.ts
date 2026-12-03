import { describe, expect, it } from "vitest"

import type { User } from "../types/user"
import { countActive, filterUsers } from "./filter-users"
import { formatFutureAppointments } from "./format-next-appointment"

const user = (overrides: Partial<User>): User => ({
  id: "1",
  name: "Juliette Ferrars",
  email: "juliette@hairtech.com",
  role: "ADMIN",
  active: true,
  firstAccessPending: false,
  professional: null,
  ...overrides,
})

const USERS = [
  user({ id: "1" }),
  user({ id: "2", name: "Olívia Prado", email: "olivia@hairtech.com", role: "RECEPTIONIST" }),
  user({ id: "3", name: "Priya Nair", email: "priya@hairtech.com", role: "RECEPTIONIST", active: false }),
  user({ id: "4", name: "Evie Sage", email: "evie@hairtech.com", role: "PROFESSIONAL" }),
]

const ALL = { search: "", role: "ALL", status: "ALL" } as const

const ids = (users: User[]) => users.map((u) => u.id)

describe("filterUsers", () => {
  it("devolve todos sem filtros", () => {
    expect(ids(filterUsers(USERS, ALL))).toEqual(["1", "2", "3", "4"])
  })

  it("busca por nome ignorando acentos e caixa", () => {
    expect(ids(filterUsers(USERS, { ...ALL, search: "  OLIVIA " }))).toEqual(["2"])
  })

  it("busca por e-mail", () => {
    expect(ids(filterUsers(USERS, { ...ALL, search: "evie@" }))).toEqual(["4"])
  })

  it("filtra por perfil", () => {
    expect(ids(filterUsers(USERS, { ...ALL, role: "RECEPTIONIST" }))).toEqual(["2", "3"])
  })

  it("filtra por status", () => {
    expect(ids(filterUsers(USERS, { ...ALL, status: "INACTIVE" }))).toEqual(["3"])
    expect(ids(filterUsers(USERS, { ...ALL, status: "ACTIVE" }))).toEqual(["1", "2", "4"])
  })

  it("combina os filtros", () => {
    expect(filterUsers(USERS, { search: "priya", role: "RECEPTIONIST", status: "ACTIVE" })).toEqual([])
  })
})

describe("countActive", () => {
  it("conta apenas os ativos", () => {
    expect(countActive(USERS)).toBe(3)
  })
})

describe("formatFutureAppointments", () => {
  const today = "2026-11-30"

  it("próximo atendimento hoje", () => {
    expect(
      formatFutureAppointments({ total: 5, next: { date: today, startTime: "15:30" }, today })
    ).toBe("5 atendimentos futuros · próximo hoje às 15:30")
  })

  it("próximo atendimento amanhã, virando o mês", () => {
    expect(
      formatFutureAppointments({ total: 1, next: { date: "2026-12-01", startTime: "09:00" }, today })
    ).toBe("1 atendimento futuro · próximo amanhã às 09:00")
  })

  it("próximo atendimento em outra data", () => {
    expect(
      formatFutureAppointments({ total: 2, next: { date: "2026-12-04", startTime: "10:15" }, today })
    ).toBe("2 atendimentos futuros · próximo em 04/12 às 10:15")
  })

  it("sem próximo conhecido mostra só a contagem", () => {
    expect(formatFutureAppointments({ total: 3, next: null, today })).toBe("3 atendimentos futuros")
  })
})
