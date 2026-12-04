import { describe, expect, it } from "vitest"

import { formatDuration, formatPrice, maskPrice, parsePrice, priceToInput } from "./format"

describe("formatPrice / formatDuration", () => {
  it("formata como na tela 15", () => {
    expect(formatPrice(220)).toBe("R$ 220,00")
    expect(formatPrice(1234.5)).toBe("R$ 1.234,50")
    expect(formatDuration(90)).toBe("90 min")
  })
})

describe("maskPrice", () => {
  it("preenche pela direita, como centavos", () => {
    expect(maskPrice("1")).toBe("0,01")
    expect(maskPrice("12000")).toBe("120,00")
    expect(maskPrice("123456")).toBe("1.234,56")
  })

  it("reaplica a máscara sobre o texto já formatado", () => {
    // Digitar "5" depois de "120,00".
    expect(maskPrice("120,005")).toBe("1.200,05")
    // Apagar o último dígito de "120,00".
    expect(maskPrice("120,0")).toBe("12,00")
  })

  it("ignora o que não é dígito e limita a 99.999.999,99", () => {
    expect(maskPrice("R$ 4a5")).toBe("0,45")
    expect(maskPrice("123456789012")).toBe("12.345.678,90")
  })

  it("esvazia com o backspace e aceita serviço gratuito", () => {
    expect(maskPrice("0,0")).toBe("")
    expect(maskPrice("")).toBe("")
    expect(maskPrice("000")).toBe("0,00")
  })
})

describe("parsePrice / priceToInput", () => {
  it("lê o preço no formato da tela", () => {
    expect(parsePrice("1.234,50")).toBe(1234.5)
    expect(parsePrice("120,00")).toBe(120)
    expect(parsePrice("45")).toBe(45)
    expect(parsePrice("0,5")).toBe(0.5)
  })

  it.each(["", "abc", "12,345", "1,234.50", "-3"])("recusa %p", (text) => {
    expect(parsePrice(text)).toBeNull()
  })

  it("ida e volta", () => {
    expect(priceToInput(380)).toBe("380,00")
    expect(parsePrice(priceToInput(99_999_999.99))).toBe(99_999_999.99)
  })
})
