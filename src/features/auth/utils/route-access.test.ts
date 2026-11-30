import { describe, expect, it } from "vitest"

import { isPublicPath, resolveAuthRedirect, safeNextPath } from "./route-access"

describe("isPublicPath", () => {
  it.each(["/login", "/recuperar-senha", "/definir-senha", "/redefinir-senha", "/sair", "/style-guide"])(
    "%s é pública",
    (path) => expect(isPublicPath(path)).toBe(true)
  )

  it.each(["/", "/agenda", "/login-admin", "/usuarios/1"])("%s é privada", (path) => {
    expect(isPublicPath(path)).toBe(false)
  })
})

describe("resolveAuthRedirect", () => {
  it("manda quem não tem sessão para o login, guardando o destino", () => {
    expect(resolveAuthRedirect("/agenda", "?dia=2", false)).toBe(
      "/login?next=%2Fagenda%3Fdia%3D2"
    )
  })

  it("não adiciona next quando o destino é o início", () => {
    expect(resolveAuthRedirect("/", "", false)).toBe("/login")
  })

  it("deixa rotas públicas abertas sem sessão", () => {
    expect(resolveAuthRedirect("/redefinir-senha", "?token=x", false)).toBeNull()
  })

  it("tira quem já está logado do login e da recuperação de senha", () => {
    expect(resolveAuthRedirect("/login", "", true)).toBe("/")
    expect(resolveAuthRedirect("/recuperar-senha", "", true)).toBe("/")
  })

  it("deixa quem está logado abrir links de definir/redefinir senha", () => {
    expect(resolveAuthRedirect("/definir-senha", "?token=x", true)).toBeNull()
  })

  it("deixa rotas privadas seguirem com sessão", () => {
    expect(resolveAuthRedirect("/agenda", "", true)).toBeNull()
  })
})

describe("safeNextPath", () => {
  it("aceita caminhos internos com query", () => {
    expect(safeNextPath("/agenda?dia=2")).toBe("/agenda?dia=2")
  })

  it.each([null, "", "agenda", "//evil.com", "https://evil.com", "/\\evil.com"])(
    "recusa %s e volta para o início",
    (next) => expect(safeNextPath(next)).toBe("/")
  )

  it("evita voltar para páginas de visitante ou para /sair", () => {
    expect(safeNextPath("/login")).toBe("/")
    expect(safeNextPath("/sair")).toBe("/")
  })
})
