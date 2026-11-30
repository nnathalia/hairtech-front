import { describe, expect, it } from "vitest"

import { getInitials } from "./initials"

describe("getInitials", () => {
  it("usa a primeira letra do primeiro e do último nome", () => {
    expect(getInitials("Juliana Pereira")).toBe("JP")
    expect(getInitials("Ana Beatriz Costa Lima")).toBe("AL")
  })

  it("ignora partículas como da, de, do, dos, das e e", () => {
    expect(getInitials("Maria da Silva")).toBe("MS")
    expect(getInitials("João dos Santos")).toBe("JS")
    expect(getInitials("Pedro e Paulo")).toBe("PP")
  })

  it("usa as duas primeiras letras quando há um único nome", () => {
    expect(getInitials("Fernanda")).toBe("FE")
  })

  it("retorna sempre em caixa alta", () => {
    expect(getInitials("camila duarte")).toBe("CD")
  })

  it("tolera espaços extras", () => {
    expect(getInitials("  Bruno    Costa  ")).toBe("BC")
  })

  it("retorna ? quando o nome está vazio", () => {
    expect(getInitials("")).toBe("?")
    expect(getInitials("   ")).toBe("?")
  })
})
