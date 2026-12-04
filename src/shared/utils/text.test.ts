import { describe, expect, it } from "vitest"

import { foldText, includesFolded, pluralize } from "./text"

describe("foldText", () => {
  it("tira acentos e maiúsculas", () => {
    expect(foldText("Coloração ÁGUA")).toBe("coloracao agua")
  })
})

describe("includesFolded", () => {
  it("busca ignorando acentos e maiúsculas", () => {
    expect(includesFolded("Hidratação profunda", "HIDRATACAO")).toBe(true)
    expect(includesFolded("Corte", "escova")).toBe(false)
  })

  it("termo vazio casa com tudo, inclusive texto ausente", () => {
    expect(includesFolded(null, "  ")).toBe(true)
    expect(includesFolded(null, "a")).toBe(false)
  })
})

describe("pluralize", () => {
  it("escolhe singular ou plural pela quantidade", () => {
    expect(pluralize(1, "serviço", "serviços")).toBe("1 serviço")
    expect(pluralize(0, "serviço", "serviços")).toBe("0 serviços")
  })
})
