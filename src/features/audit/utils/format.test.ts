import { describe, expect, it } from "vitest"

import type { AuditLog } from "../types/audit-log"
import { actionLabel, moduleIcon, recordHref } from "./catalog"
import { authorName, authorRole, formatCount, formatDateTime, formatDateTimeLong, formatDay } from "./format"
import { searchLogs } from "./search-logs"

function log(overrides: Partial<AuditLog> = {}): AuditLog {
  return {
    id: "1",
    user: { id: "u1", name: "Olívia Prado", email: "olivia@hairtech.com", role: "RECEPTIONIST" },
    module: "Clientes",
    action: "Editar",
    description: "Maria Silva — campos: Telefone",
    createdAt: "2026-06-12T16:20:00.000Z",
    ...overrides,
  }
}

describe("datas", () => {
  it("mostra a data e hora no fuso do salão", () => {
    expect(formatDateTime("2026-06-12T16:20:00.000Z")).toBe("12/06/2026 13:20")
    expect(formatDateTimeLong("2026-06-12T16:02:00.000Z")).toBe("12/06/2026 às 13:02")
    expect(formatDateTime("inválida")).toBe("—")
  })

  it("formata o dia dos filtros", () => {
    expect(formatDay("2026-06-01")).toBe("01/06/2026")
  })
})

describe("autor", () => {
  it("usa nome e perfil do momento da ação", () => {
    expect(authorName(log().user)).toBe("Olívia Prado")
    expect(authorRole(log().user)).toBe("Recepcionista")
  })

  it("sem usuário cadastrado, mostra o e-mail digitado", () => {
    const user = { id: null, name: null, email: "x@y.com", role: null }
    expect(authorName(user)).toBe("x@y.com")
    expect(authorRole(user)).toBe("Sem perfil")
  })

  it("sem usuário algum, a ação é do sistema (rotina automática)", () => {
    const user = { id: null, name: null, email: null, role: null }
    expect(authorName(user)).toBe("Sistema")
    expect(authorRole(user)).toBe("Rotina automática")
  })

  it("usuário excluído mantém o nome do momento da ação", () => {
    const user = { id: null, name: "Olívia Prado", email: null, role: null }
    expect(authorName(user)).toBe("Olívia Prado")
    expect(authorRole(user)).toBe("Sem perfil")
  })
})

describe("catálogo", () => {
  it("traduz a ação da API para o rótulo da tela", () => {
    expect(actionLabel("Criar")).toBe("Criação")
    expect(actionLabel("Alterar status")).toBe("Alteração de status")
    expect(actionLabel("Ação nova")).toBe("Ação nova")
  })

  it("tem ícone até para módulos desconhecidos", () => {
    expect(moduleIcon("Clientes")).toBeDefined()
    expect(moduleIcon("Módulo novo")).toBeDefined()
  })

  it("leva ao cadastro só quando o módulo tem página e o registro ainda existe", () => {
    expect(recordHref("Clientes", "Editar", "abc")).toBe("/clientes/abc")
    expect(recordHref("Clientes", "Excluir", "abc")).toBeNull()
    expect(recordHref("Usuários", "Editar", "abc")).toBeNull()
    expect(recordHref("Clientes", "Criar", null)).toBeNull()
  })

  it("separa milhar como no protótipo", () => {
    expect(formatCount(1284)).toBe("1.284")
  })
})

describe("searchLogs", () => {
  const logs = [
    log(),
    log({ id: "2", user: { id: "u2", name: "Nazeera Ibrahim", email: "n@h.com", role: "PROFESSIONAL" }, module: "Agendamentos", action: "Alterar status", description: "#152" }),
  ]

  it("busca por usuário sem acento, módulo, ação traduzida e descrição", () => {
    expect(searchLogs(logs, "olivia").map((item) => item.id)).toEqual(["1"])
    expect(searchLogs(logs, "agendamentos").map((item) => item.id)).toEqual(["2"])
    expect(searchLogs(logs, "alteração de status").map((item) => item.id)).toEqual(["2"])
    expect(searchLogs(logs, "telefone").map((item) => item.id)).toEqual(["1"])
  })

  it("busca pelo nome do registro afetado", () => {
    const withTarget = [log({ id: "3", target: { id: "t1", name: "Mariana Costa" }, description: "campos: Telefone" })]
    expect(searchLogs(withTarget, "mariana")).toHaveLength(1)
    expect(searchLogs([log({ target: null })], "mariana")).toHaveLength(0)
  })

  it("busca vazia devolve tudo", () => {
    expect(searchLogs(logs, "  ")).toHaveLength(2)
  })
})
