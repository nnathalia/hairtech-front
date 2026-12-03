import { describe, expect, it } from "vitest"

import { formatPhone, isMobilePhone, isValidPhone, phoneDigits, whatsappUrl } from "./phone"

describe("phoneDigits", () => {
  it("mantém só os dígitos e tira o +55 de um número completo", () => {
    expect(phoneDigits("(69) 99988-7766")).toBe("69999887766")
    expect(phoneDigits("+55 69 99988-7766")).toBe("69999887766")
    expect(phoneDigits("+55 69 3221-1234")).toBe("6932211234")
  })

  it("limita a 11 dígitos", () => {
    expect(phoneDigits("699998877661234")).toBe("69999887766")
  })
})

describe("formatPhone", () => {
  it("aplica a máscara aos poucos", () => {
    expect(formatPhone("")).toBe("")
    expect(formatPhone("6")).toBe("(6")
    expect(formatPhone("69")).toBe("(69")
    expect(formatPhone("699")).toBe("(69) 9")
    expect(formatPhone("699998")).toBe("(69) 9998")
    expect(formatPhone("6999988")).toBe("(69) 9998-8")
  })

  it("formata fixo e celular completos", () => {
    expect(formatPhone("6932211234")).toBe("(69) 3221-1234")
    expect(formatPhone("69999887766")).toBe("(69) 99988-7766")
  })
})

describe("isValidPhone", () => {
  it("aceita fixo e celular com DDD", () => {
    expect(isValidPhone("(69) 99988-7766")).toBe(true)
    expect(isValidPhone("(69) 3221-1234")).toBe(true)
  })

  it("recusa número incompleto, DDD inválido e celular sem o 9", () => {
    expect(isValidPhone("(69) 9998-776")).toBe(false)
    expect(isValidPhone("(09) 99988-7766")).toBe(false)
    expect(isValidPhone("(69) 89988-7766")).toBe(false)
    expect(isValidPhone("(69) 1221-1234")).toBe(false)
  })
})

describe("WhatsApp", () => {
  it("só existe para celular", () => {
    expect(isMobilePhone("69999887766")).toBe(true)
    expect(isMobilePhone("6932211234")).toBe(false)
    expect(whatsappUrl("69999887766")).toBe("https://wa.me/5569999887766")
    expect(whatsappUrl("6932211234")).toBeNull()
  })
})
