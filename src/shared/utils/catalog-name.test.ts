import { describe, expect, it } from "vitest"

import { normalizeCatalogName, validateCatalogName } from "./catalog-name"

const RULES = { maxLength: 20, requiredMessage: "Informe o nome." }

describe("normalizeCatalogName", () => {
  it("tira espaços nas pontas e repetidos", () => {
    expect(normalizeCatalogName("  Corte   + Escova ")).toBe("Corte + Escova")
  })
})

describe("validateCatalogName", () => {
  it.each(["Corte", "Unhas & Pés", "Barba/Bigode", "Corte (inf)", "Escova 2.0"])("aceita %s", (name) => {
    expect(validateCatalogName(name, RULES)).toBeUndefined()
  })

  it("exige o nome dentro dos limites", () => {
    expect(validateCatalogName("  ", RULES)).toBe("Informe o nome.")
    expect(validateCatalogName("A", RULES)).toBe("O nome deve ter pelo menos 2 caracteres.")
    expect(validateCatalogName("a".repeat(21), RULES)).toBe("O nome deve ter no máximo 20 caracteres.")
  })

  it.each(["<b>", "Corte #1", "Corte_novo", "123"])("recusa %s, como a API", (name) => {
    expect(validateCatalogName(name, RULES)).toBe("Use letras, números, espaços e os símbolos & / - + . , ( ).")
  })
})
