import { describe, expect, it } from "vitest"

import {
  buildSpecialtyCreate,
  buildSpecialtyUpdate,
  fieldErrorsFromApi,
  initialSpecialtyValues,
  isSpecialtyFormValues,
  validateName,
  validateSpecialtyForm,
} from "./specialty-form"

describe("validateName", () => {
  it.each(["Colorimetria", "Manicure & Pedicure", "Barbeiro/Visagista", "Depilação a laser 2.0", "Corte (infantil)"])(
    "aceita %s",
    (name) => {
      expect(validateName(name)).toBeUndefined()
    }
  )

  it("exige o nome, com 2 a 80 caracteres", () => {
    expect(validateName("   ")).toBe("Informe o nome da especialidade.")
    expect(validateName("A")).toBe("O nome deve ter pelo menos 2 caracteres.")
    expect(validateName("a".repeat(81))).toBe("O nome deve ter no máximo 80 caracteres.")
  })

  it.each(["<b>", "Colorista #1", "Colorista_senior", "123", "---"])("recusa %s, como a API", (name) => {
    expect(validateName(name)).toBe("Use letras, números, espaços e os símbolos & / - + . , ( ).")
  })
})

describe("validateSpecialtyForm", () => {
  it("limita a descrição a 255 caracteres", () => {
    expect(validateSpecialtyForm({ name: "Colorimetria", description: "a".repeat(256) })).toEqual({
      description: "A descrição deve ter no máximo 255 caracteres.",
    })
    expect(validateSpecialtyForm({ name: "Colorimetria", description: "" })).toEqual({})
  })
})

describe("payloads", () => {
  it("normaliza o nome e omite a descrição vazia no cadastro", () => {
    expect(buildSpecialtyCreate({ name: "  Corte   Feminino ", description: "  " })).toEqual({ name: "Corte Feminino" })
    expect(buildSpecialtyCreate({ name: "Corte", description: " Cortes e modelagens " })).toEqual({
      name: "Corte",
      description: "Cortes e modelagens",
    })
  })

  it("na edição, envia só o que mudou e null para apagar a descrição", () => {
    const original = initialSpecialtyValues({ id: "1", name: "Corte", description: "Cortes" })
    expect(buildSpecialtyUpdate({ name: "Corte ", description: "Cortes" }, original)).toEqual({})
    expect(buildSpecialtyUpdate({ name: "Corte Feminino", description: "" }, original)).toEqual({
      name: "Corte Feminino",
      description: null,
    })
  })
})

describe("fieldErrorsFromApi", () => {
  it("associa as mensagens da API aos campos", () => {
    expect(
      fieldErrorsFromApi([
        "Já existe uma especialidade com esse nome",
        "A descrição deve ter no máximo 255 caracteres",
        "Outro erro",
      ])
    ).toEqual({
      name: "Já existe uma especialidade com esse nome",
      description: "A descrição deve ter no máximo 255 caracteres",
    })
  })
})

describe("isSpecialtyFormValues", () => {
  it("confere o formato vindo do navegador", () => {
    expect(isSpecialtyFormValues({ name: "a", description: "" })).toBe(true)
    expect(isSpecialtyFormValues({ name: "a" })).toBe(false)
    expect(isSpecialtyFormValues(null)).toBe(false)
  })
})
