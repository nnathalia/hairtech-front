import { describe, expect, it } from "vitest"

import { readLinkParams } from "./link-params"

const TOKEN = "a".repeat(64)

describe("readLinkParams", () => {
  it("lê token e e-mail válidos", () => {
    expect(readLinkParams({ token: TOKEN, email: "ana@hairtech.com" })).toEqual({
      token: TOKEN,
      email: "ana@hairtech.com",
    })
  })

  it("normaliza o token para minúsculas e usa o primeiro valor repetido", () => {
    expect(readLinkParams({ token: ["F".repeat(64), "x"] }).token).toBe("f".repeat(64))
  })

  it("descarta token e e-mail fora do formato", () => {
    expect(readLinkParams({ token: "abc", email: "não-é-email" })).toEqual({
      token: undefined,
      email: undefined,
    })
  })

  it("aceita link sem e-mail", () => {
    expect(readLinkParams({ token: TOKEN })).toEqual({ token: TOKEN, email: undefined })
  })
})
