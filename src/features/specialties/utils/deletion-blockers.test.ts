import { describe, expect, it } from "vitest"

import type { DeletionBlocker } from "../types/specialty"

import {
  blockersInstruction,
  blockersSubject,
  describeBlocker,
  parseDeletionBlockers,
} from "./deletion-blockers"

const PREFIX = "Não é possível excluir esta especialidade porque existem registros vinculados:"

describe("parseDeletionBlockers", () => {
  it("lê os profissionais vinculados", () => {
    expect(parseDeletionBlockers([`${PREFIX} 2 profissionais (Evie Sage, Nazeera Ibrahim).`])).toEqual([
      { kind: "professionals", count: 2, names: ["Evie Sage", "Nazeera Ibrahim"] },
    ])
  })

  it("lê serviços (com parênteses no nome) e profissionais juntos", () => {
    expect(
      parseDeletionBlockers([`${PREFIX} 2 serviços (Coloração (tintura), Mechas) e 1 profissional (Evie Sage).`])
    ).toEqual([
      { kind: "services", count: 2, names: ["Coloração (tintura)", "Mechas"] },
      { kind: "professionals", count: 1, names: ["Evie Sage"] },
    ])
  })

  it("descarta o 'e mais N' da lista de nomes", () => {
    expect(parseDeletionBlockers([`${PREFIX} 7 serviços (A, B, C, D, E e mais 2).`])).toEqual([
      { kind: "services", count: 7, names: ["A", "B", "C", "D", "E"] },
    ])
  })

  it("devolve vazio quando a mensagem não detalha", () => {
    expect(
      parseDeletionBlockers(["Não é possível excluir esta especialidade porque existem registros vinculados."])
    ).toEqual([])
  })
})

describe("textos da tela 10b", () => {
  const professionals: DeletionBlocker = { kind: "professionals", count: 2, names: ["Nazeera Ibrahim", "Evie Sage"] }
  const service: DeletionBlocker = { kind: "services", count: 1, names: ["Corte"] }

  it("descreve cada vínculo", () => {
    expect(describeBlocker(professionals)).toBe("2 profissionais vinculados")
    expect(describeBlocker(service)).toBe("1 serviço vinculado")
  })

  it("orienta de onde remover a especialidade", () => {
    expect(blockersInstruction([{ ...professionals, names: [...professionals.names] }])).toBe(
      "Remova esta especialidade dos 2 profissionais vinculados (Nazeera Ibrahim, Evie Sage) antes de excluí-la."
    )
    expect(
      blockersInstruction([
        { ...service, names: [...service.names] },
        { kind: "professionals", count: 8, names: ["A", "B", "C", "D", "E"] },
      ])
    ).toBe(
      "Remova esta especialidade do serviço vinculado (Corte) e dos 8 profissionais vinculados (A, B, C, D, E e mais 3) antes de excluí-la."
    )
    expect(blockersInstruction([])).toBe(
      "Remova esta especialidade dos serviços e profissionais que a utilizam antes de excluí-la."
    )
  })

  it("resume o que está vinculado", () => {
    expect(blockersSubject([{ ...professionals, names: [] }])).toBe("profissionais vinculados")
    expect(blockersSubject([{ ...service, names: [] }])).toBe("serviços vinculados")
    expect(blockersSubject([])).toBe("serviços ou profissionais vinculados")
  })
})
