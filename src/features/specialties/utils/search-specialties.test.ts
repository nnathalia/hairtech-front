import { describe, expect, it } from "vitest"

import { searchSpecialties } from "./search-specialties"

const specialties = [
  { id: "1", name: "Colorimetria", description: "Técnicas de coloração e mechas" },
  { id: "2", name: "Corte Masculino", description: null },
  { id: "3", name: "Tratamentos Capilares", description: "Hidratação e nutrição" },
]

describe("searchSpecialties", () => {
  it("devolve tudo sem busca", () => {
    expect(searchSpecialties(specialties, "  ")).toHaveLength(3)
  })

  it("busca no nome e na descrição, ignorando maiúsculas e acentos", () => {
    expect(searchSpecialties(specialties, "MASCULINO").map(({ id }) => id)).toEqual(["2"])
    expect(searchSpecialties(specialties, "coloracao").map(({ id }) => id)).toEqual(["1"])
    expect(searchSpecialties(specialties, "hidrat").map(({ id }) => id)).toEqual(["3"])
  })
})
