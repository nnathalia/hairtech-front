import { describe, expect, it } from "vitest"

import { countActiveByRole, PERMISSIONS, ROLES_IN_ORDER } from "./permissions"

describe("PERMISSIONS", () => {
  it("cada funcionalidade tem ao menos um perfil e não repete o nome", () => {
    const labels = PERMISSIONS.map((permission) => permission.label)
    expect(new Set(labels).size).toBe(labels.length)
    for (const permission of PERMISSIONS) {
      expect(permission.roles.length).toBeGreaterThan(0)
      for (const role of permission.roles) expect(ROLES_IN_ORDER).toContain(role)
    }
  })

  it("gestão de usuários é exclusiva do Administrador", () => {
    const users = PERMISSIONS.filter((permission) => permission.label.includes("usuários"))
    expect(users.map((permission) => permission.roles)).toEqual([["ADMIN"], ["ADMIN"]])
  })

  it("a Recepcionista consulta a jornada dos profissionais, sem configurá-la (RF17)", () => {
    const view = PERMISSIONS.find((permission) => permission.label === "Consultar a jornada dos profissionais")
    const edit = PERMISSIONS.find((permission) => permission.label === "Configurar a própria jornada")
    expect(view?.roles).toContain("RECEPTIONIST")
    expect(edit?.roles).toEqual(["PROFESSIONAL"])
  })
})

describe("countActiveByRole", () => {
  it("conta só os ativos de cada perfil", () => {
    expect(
      countActiveByRole([
        { role: "ADMIN", active: true },
        { role: "PROFESSIONAL", active: true },
        { role: "PROFESSIONAL", active: false },
        { role: "PROFESSIONAL", active: true },
      ])
    ).toEqual({ ADMIN: 1, RECEPTIONIST: 0, PROFESSIONAL: 2 })
  })
})
