import { describe, expect, it } from "vitest"

import { MAX_RESULTS_PER_GROUP, searchAppointmentsGlobally, searchCustomersGlobally } from "./global-search"

const customer = (id: string, name: string, phone = "69999990000") => ({ id, name, phone })

const appointment = (
  id: string,
  date: string,
  startTime: string,
  overrides: { customer?: string; phone?: string; service?: string; professional?: string } = {}
) => ({
  id,
  date,
  startTime,
  customer: { name: overrides.customer ?? "Ana Souza", phone: overrides.phone ?? "69999990000" },
  service: { name: overrides.service ?? "Corte" },
  professional: { name: overrides.professional ?? "Carla Lima" },
})

describe("searchCustomersGlobally", () => {
  const customers = [
    customer("1", "Mariana Alves", "69988887777"),
    customer("2", "João Mariano"),
    customer("3", "Pedro Costa"),
  ]

  it("ignora termos curtos", () => {
    expect(searchCustomersGlobally(customers, "m")).toEqual([])
    expect(searchCustomersGlobally(customers, "  ")).toEqual([])
  })

  it("encontra pelo nome sem acentos e põe quem começa com o termo antes", () => {
    expect(searchCustomersGlobally(customers, "mari").map((item) => item.id)).toEqual(["1", "2"])
    expect(searchCustomersGlobally(customers, "joao").map((item) => item.id)).toEqual(["2"])
  })

  it("encontra pelo telefone com ou sem máscara", () => {
    expect(searchCustomersGlobally(customers, "(69) 98888").map((item) => item.id)).toEqual(["1"])
    expect(searchCustomersGlobally(customers, "7777").map((item) => item.id)).toEqual(["1"])
  })

  it("limita a quantidade de resultados", () => {
    const many = Array.from({ length: 10 }, (_, index) => customer(String(index), `Ana ${index}`))
    expect(searchCustomersGlobally(many, "ana")).toHaveLength(MAX_RESULTS_PER_GROUP)
  })
})

describe("searchAppointmentsGlobally", () => {
  const today = "2026-12-03"

  it("encontra por cliente, serviço ou profissional", () => {
    const appointments = [
      appointment("a", today, "09:00", { customer: "Bruna Reis" }),
      appointment("b", today, "10:00", { service: "Coloração" }),
      appointment("c", today, "11:00", { professional: "Bruno Dias" }),
    ]
    expect(searchAppointmentsGlobally(appointments, "brun", today).map((item) => item.id)).toEqual(["a", "c"])
    expect(searchAppointmentsGlobally(appointments, "coloracao", today).map((item) => item.id)).toEqual(["b"])
  })

  it("mostra os próximos primeiro e depois os passados, do mais recente", () => {
    const appointments = [
      appointment("past-old", "2026-11-01", "09:00"),
      appointment("later", "2026-12-10", "09:00"),
      appointment("past-recent", "2026-12-02", "09:00"),
      appointment("soon", today, "14:00"),
      appointment("sooner", today, "08:00"),
    ]
    expect(searchAppointmentsGlobally(appointments, "ana", today).map((item) => item.id)).toEqual([
      "sooner",
      "soon",
      "later",
      "past-recent",
      "past-old",
    ])
  })

  it("com um número, compara só o telefone do cliente", () => {
    const appointments = [
      appointment("a", today, "09:00", { phone: "69912345678" }),
      appointment("b", today, "10:00", { service: "Pacote 1234" }),
    ]
    expect(searchAppointmentsGlobally(appointments, "1234", today).map((item) => item.id)).toEqual(["a"])
  })
})
