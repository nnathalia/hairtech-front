import { describe, expect, it } from "vitest"

import type { Category, Service } from "../types/service"

import { ALL_CATEGORIES, filterServices, searchCategories, withServices } from "./filter-catalog"

const service = (id: string, name: string, categoryId: string): Service => ({
  id,
  name,
  category: { id: categoryId, name: categoryId },
  specialty: { id: "spec", name: "Especialidade" },
  durationMinutes: 30,
  price: 50,
  active: true,
})

const services = [service("1", "Coloração", "quimica"), service("2", "Corte Feminino", "cabelo"), service("3", "Escova", "cabelo")]

const categories: Category[] = [
  { id: "cabelo", name: "Cabelo", description: "Cortes, escovas e finalização" },
  { id: "quimica", name: "Química", description: null },
  { id: "unhas", name: "Unhas", description: null },
]

describe("filterServices", () => {
  it("busca pelo nome ignorando acentos", () => {
    expect(filterServices(services, "coloracao", ALL_CATEGORIES).map(({ id }) => id)).toEqual(["1"])
  })

  it("filtra pela categoria, junto com a busca", () => {
    expect(filterServices(services, "", "cabelo").map(({ id }) => id)).toEqual(["2", "3"])
    expect(filterServices(services, "escova", "cabelo").map(({ id }) => id)).toEqual(["3"])
    expect(filterServices(services, "", ALL_CATEGORIES)).toHaveLength(3)
  })
})

describe("searchCategories", () => {
  it("busca no nome e na descrição", () => {
    expect(searchCategories(categories, "QUIMICA").map(({ id }) => id)).toEqual(["quimica"])
    expect(searchCategories(categories, "escovas").map(({ id }) => id)).toEqual(["cabelo"])
    expect(searchCategories(categories, " ")).toHaveLength(3)
  })
})

describe("withServices", () => {
  it("junta a cada categoria os serviços dela", () => {
    expect(withServices(categories, services).map((category) => category.services.map(({ name }) => name))).toEqual([
      ["Corte Feminino", "Escova"],
      ["Coloração"],
      [],
    ])
  })
})
