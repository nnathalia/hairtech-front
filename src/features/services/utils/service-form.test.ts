import { describe, expect, it } from "vitest"

import type { Service, ServiceFormValues } from "../types/service"

import {
  buildServiceCreate,
  buildServiceUpdate,
  initialServiceValues,
  isServiceFormValues,
  serviceFieldErrorsFromApi,
  validateDuration,
  validatePrice,
  validateServiceForm,
} from "./service-form"

const VALID: ServiceFormValues = {
  name: "Corte + Escova",
  categoryId: "cat-1",
  specialtyId: "spec-1",
  duration: "90",
  price: "120,00",
}

const SERVICE: Service = {
  id: "s1",
  name: "Coloração",
  category: { id: "cat-1", name: "Química" },
  specialty: { id: "spec-1", name: "Colorimetria" },
  durationMinutes: 120,
  price: 220,
  active: true,
}

describe("validateServiceForm", () => {
  it("aceita o exemplo da tela 16", () => {
    expect(validateServiceForm(VALID)).toEqual({})
  })

  it("exige todos os campos", () => {
    expect(validateServiceForm({ name: "", categoryId: "", specialtyId: "", duration: "", price: "" })).toEqual({
      name: "Informe o nome do serviço.",
      categoryId: "Escolha a categoria.",
      specialtyId: "Escolha a especialidade necessária.",
      duration: "Informe a duração em minutos.",
      price: "Informe o preço.",
    })
  })

  it("limita o nome a 120 caracteres", () => {
    expect(validateServiceForm({ ...VALID, name: "a".repeat(121) }).name).toBe(
      "O nome deve ter no máximo 120 caracteres."
    )
  })
})

describe("validateDuration", () => {
  it.each([
    ["0", "A duração deve ser de pelo menos 1 minuto."],
    ["1441", "A duração deve ser de no máximo 1440 minutos (24 horas)."],
    ["30.5", "Use apenas números inteiros positivos."],
    ["-5", "Use apenas números inteiros positivos."],
  ])("recusa %p", (text, message) => {
    expect(validateDuration(text)).toBe(message)
  })

  it("aceita de 1 a 1440 minutos", () => {
    expect(validateDuration("1")).toBeUndefined()
    expect(validateDuration("1440")).toBeUndefined()
  })
})

describe("validatePrice", () => {
  it("aceita zero e recusa formato inválido", () => {
    expect(validatePrice("0,00")).toBeUndefined()
    expect(validatePrice("12,345")).toBe("Use o formato 0,00.")
  })
})

describe("payloads", () => {
  it("normaliza o nome e converte duração e preço", () => {
    expect(buildServiceCreate({ ...VALID, name: "  Corte   + Escova ", price: "1.234,50" })).toEqual({
      name: "Corte + Escova",
      categoryId: "cat-1",
      specialtyId: "spec-1",
      durationMinutes: 90,
      price: 1234.5,
    })
  })

  it("na edição, parte dos dados do serviço e envia só o que mudou", () => {
    const original = initialServiceValues(SERVICE)
    expect(original).toEqual({
      name: "Coloração",
      categoryId: "cat-1",
      specialtyId: "spec-1",
      duration: "120",
      price: "220,00",
    })
    expect(buildServiceUpdate({ ...original, name: "Coloração " }, original)).toEqual({})
    expect(buildServiceUpdate({ ...original, price: "250,00", specialtyId: "spec-2" }, original)).toEqual({
      specialtyId: "spec-2",
      price: 250,
    })
  })
})

describe("serviceFieldErrorsFromApi", () => {
  it("associa as mensagens da API aos campos", () => {
    expect(
      serviceFieldErrorsFromApi([
        "Já existe um serviço com esse nome",
        "A especialidade informada não existe",
        "A duração deve ser de no máximo 1440 minutos",
        "Outro erro",
      ])
    ).toEqual({
      name: "Já existe um serviço com esse nome",
      specialtyId: "A especialidade informada não existe",
      duration: "A duração deve ser de no máximo 1440 minutos",
    })
  })
})

describe("isServiceFormValues", () => {
  it("confere o formato vindo do navegador", () => {
    expect(isServiceFormValues(VALID)).toBe(true)
    expect(isServiceFormValues({ ...VALID, price: 120 })).toBe(false)
    expect(isServiceFormValues(null)).toBe(false)
  })
})
