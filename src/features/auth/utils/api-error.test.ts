import { describe, expect, it } from "vitest"

import {
  ApiError,
  GENERIC_ERROR_MESSAGE,
  NETWORK_ERROR_MESSAGE,
  parseApiErrorMessages,
  toUserMessage,
} from "./api-error"

describe("parseApiErrorMessages", () => {
  it("lê message como string", () => {
    expect(parseApiErrorMessages({ message: "Usuário inativo" })).toEqual(["Usuário inativo"])
  })

  it("lê message como lista (erros de validação)", () => {
    expect(parseApiErrorMessages({ message: ["E-mail inválido", 1] })).toEqual(["E-mail inválido"])
  })

  it("ignora corpos sem message", () => {
    expect(parseApiErrorMessages(null)).toEqual([])
    expect(parseApiErrorMessages("texto")).toEqual([])
  })
})

describe("toUserMessage", () => {
  it("usa a mensagem da API", () => {
    expect(toUserMessage(new ApiError(403, ["Usuário inativo"]))).toBe("Usuário inativo")
  })

  it("aplica override por status", () => {
    expect(toUserMessage(new ApiError(401, ["x"]), { 401: "Credenciais inválidas" })).toBe(
      "Credenciais inválidas"
    )
  })

  it("traduz o 429 do throttler e preserva o 429 do bloqueio por e-mail", () => {
    expect(toUserMessage(new ApiError(429, ["ThrottlerException: Too Many Requests"]))).toMatch(
      /Muitas tentativas/
    )
    expect(toUserMessage(new ApiError(429, ["Tente novamente em 15 minutos"]))).toBe(
      "Tente novamente em 15 minutos"
    )
  })

  it("esconde detalhes de erros 5xx", () => {
    expect(toUserMessage(new ApiError(500, ["stack"]))).toBe(GENERIC_ERROR_MESSAGE)
  })

  it("trata falhas que não vieram da API como erro de conexão", () => {
    expect(toUserMessage(new TypeError("fetch failed"))).toBe(NETWORK_ERROR_MESSAGE)
  })
})
