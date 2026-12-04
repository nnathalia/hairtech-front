import { describe, expect, it } from "vitest"

import {
  buildCategoryCreate,
  buildCategoryUpdate,
  categoryFieldErrorsFromApi,
  initialCategoryValues,
  isCategoryFormValues,
  validateCategoryForm,
} from "./category-form"

describe("validateCategoryForm", () => {
  it("aceita o exemplo da tela 18", () => {
    expect(validateCategoryForm({ name: "Barbearia", description: "Barba, acabamentos e cuidados masculinos." })).toEqual(
      {}
    )
  })

  it("exige o nome e limita a descrição a 255 caracteres", () => {
    expect(validateCategoryForm({ name: " ", description: "a".repeat(256) })).toEqual({
      name: "Informe o nome da categoria.",
      description: "A descrição deve ter no máximo 255 caracteres.",
    })
  })
})

describe("payloads", () => {
  it("normaliza o nome e omite a descrição vazia no cadastro", () => {
    expect(buildCategoryCreate({ name: "  Unhas   & Pés ", description: "  " })).toEqual({ name: "Unhas & Pés" })
  })

  it("na edição, envia só o que mudou e null para apagar a descrição", () => {
    const original = initialCategoryValues({ id: "1", name: "Cabelo", description: "Cortes" })
    expect(buildCategoryUpdate({ name: "Cabelo", description: "Cortes " }, original)).toEqual({})
    expect(buildCategoryUpdate({ name: "Cabelo e Penteados", description: "" }, original)).toEqual({
      name: "Cabelo e Penteados",
      description: null,
    })
  })
})

describe("categoryFieldErrorsFromApi", () => {
  it("associa as mensagens da API aos campos", () => {
    expect(
      categoryFieldErrorsFromApi(["Já existe uma categoria com esse nome", "A descrição deve ter no máximo 255 caracteres"])
    ).toEqual({
      name: "Já existe uma categoria com esse nome",
      description: "A descrição deve ter no máximo 255 caracteres",
    })
  })
})

describe("isCategoryFormValues", () => {
  it("confere o formato vindo do navegador", () => {
    expect(isCategoryFormValues({ name: "a", description: "" })).toBe(true)
    expect(isCategoryFormValues({ name: "a" })).toBe(false)
  })
})
