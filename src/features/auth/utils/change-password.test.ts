import { describe, expect, it } from "vitest"

import { fieldErrorFromApi, validateChangePassword } from "./change-password"

const VALID = { currentPassword: "Cabelo2026", newPassword: "Tesoura2027", confirmNewPassword: "Tesoura2027" }

describe("validateChangePassword", () => {
  it("aceita uma troca válida", () => {
    expect(validateChangePassword(VALID)).toBeNull()
  })

  it("exige todos os campos", () => {
    expect(validateChangePassword({ currentPassword: "", newPassword: "", confirmNewPassword: "" })).toEqual({
      currentPassword: "Informe a senha atual.",
      newPassword: "Informe a nova senha.",
      confirmNewPassword: "Confirme a nova senha.",
    })
  })

  it("aplica a política de senha", () => {
    expect(validateChangePassword({ ...VALID, newPassword: "fraca", confirmNewPassword: "fraca" })).toEqual({
      newPassword: "A senha não atende aos requisitos mínimos.",
    })
  })

  it("recusa a mesma senha e confirmação diferente", () => {
    expect(validateChangePassword({ ...VALID, newPassword: "Cabelo2026", confirmNewPassword: "Cabelo2026" })).toEqual({
      newPassword: "A nova senha deve ser diferente da atual.",
    })
    expect(validateChangePassword({ ...VALID, confirmNewPassword: "Tesoura2028" })).toEqual({
      confirmNewPassword: "As senhas não coincidem.",
    })
  })
})

describe("fieldErrorFromApi", () => {
  it("leva a senha atual incorreta para o campo", () => {
    expect(fieldErrorFromApi(["Senha atual incorreta"])).toEqual({ currentPassword: "Senha atual incorreta." })
  })

  it("ignora mensagens que não são de um campo", () => {
    expect(fieldErrorFromApi(["Erro qualquer"])).toBeNull()
  })
})
