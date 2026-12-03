import { describe, expect, it } from "vitest"

import type { Customer } from "../types/customer"
import { searchCustomers, sortCustomers } from "./filter-customers"

function customer(overrides: Partial<Customer> & Pick<Customer, "name">): Customer {
  return {
    id: overrides.name,
    phone: "69999990000",
    birthDate: null,
    notes: null,
    createdAt: "2024-01-01T12:00:00.000Z",
    visits: 0,
    lastVisit: null,
    ...overrides,
  }
}

const joao = customer({
  name: "João Lima",
  phone: "69998779012",
  visits: 3,
  lastVisit: "2026-05-02",
  createdAt: "2023-02-01T12:00:00.000Z",
})
const ana = customer({
  name: "Ana Souza",
  phone: "69996541020",
  visits: 9,
  lastVisit: "2026-06-05",
  createdAt: "2025-07-01T12:00:00.000Z",
})
const maria = customer({ name: "Maria Silva", phone: "6932211234", createdAt: "2026-06-11T12:00:00.000Z" })
const all = [joao, ana, maria]

describe("searchCustomers", () => {
  it("busca por nome, sem acento nem caixa", () => {
    expect(searchCustomers(all, "joao")).toEqual([joao])
    expect(searchCustomers(all, "  SOUZA ")).toEqual([ana])
  })

  it("busca por telefone ignorando a formatação", () => {
    expect(searchCustomers(all, "(69) 99877")).toEqual([joao])
    expect(searchCustomers(all, "3221-1234")).toEqual([maria])
  })

  it("não compara o telefone quando a busca tem letras", () => {
    expect(searchCustomers(all, "a1")).toEqual([])
  })

  it("devolve todos com a busca vazia", () => {
    expect(searchCustomers(all, " ")).toEqual(all)
  })
})

describe("sortCustomers", () => {
  const names = (list: Customer[]) => list.map((item) => item.name)

  it("última visita primeiro; quem nunca veio fica no fim", () => {
    expect(names(sortCustomers(all, "lastVisit"))).toEqual(["Ana Souza", "João Lima", "Maria Silva"])
  })

  it("por nome, mais visitas e cadastro mais recente", () => {
    expect(names(sortCustomers(all, "name"))).toEqual(["Ana Souza", "João Lima", "Maria Silva"])
    expect(names(sortCustomers(all, "visits"))).toEqual(["Ana Souza", "João Lima", "Maria Silva"])
    expect(names(sortCustomers(all, "recent"))).toEqual(["Maria Silva", "Ana Souza", "João Lima"])
  })

  it("não altera a lista original", () => {
    sortCustomers(all, "recent")
    expect(names(all)).toEqual(["João Lima", "Ana Souza", "Maria Silva"])
  })
})
