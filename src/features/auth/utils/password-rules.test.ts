import { describe, expect, it } from "vitest"

import { evaluatePassword, validatePassword } from "./password-rules"

describe("evaluatePassword", () => {
  it("marca cada regra atendida", () => {
    const result = Object.fromEntries(
      evaluatePassword("Salao2026").map((rule) => [rule.id, rule.met])
    )

    expect(result).toEqual({ length: true, case: true, number: true, special: false })
  })

  it("reconhece letras acentuadas como maiúsculas e minúsculas", () => {
    const caseRule = evaluatePassword("ÁÉíóú").find((rule) => rule.id === "case")

    expect(caseRule?.met).toBe(true)
  })

  it("reconhece caractere especial", () => {
    const special = evaluatePassword("abc#").find((rule) => rule.id === "special")

    expect(special?.met).toBe(true)
  })
})

describe("validatePassword", () => {
  it("aceita senha que cumpre as regras obrigatórias, mesmo sem caractere especial", () => {
    expect(validatePassword("Salao2026")).toBeNull()
  })

  it.each(["curta1A", "semmaiuscula1", "SEMMINUSCULA1", "SemNumero"])(
    "recusa %s",
    (password) => {
      expect(validatePassword(password)).toBe("A senha não atende aos requisitos mínimos.")
    }
  )

  it("recusa senha acima de 72 bytes", () => {
    expect(validatePassword(`Aa1${"x".repeat(70)}`)).toBe("A senha é longa demais.")
  })

  it("recusa emojis", () => {
    expect(validatePassword("Salao2026😀")).toBe("A senha não pode conter emojis.")
  })
})
