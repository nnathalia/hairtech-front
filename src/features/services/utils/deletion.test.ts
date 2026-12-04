import { describe, expect, it } from "vitest"

import {
  categoryBlockerInstruction,
  describeLinkedServices,
  parseAppointmentCount,
  parseCategoryBlocker,
  serviceBlockerInstruction,
} from "./deletion"

const PREFIX = "Não é possível excluir esta categoria porque existem registros vinculados:"

describe("parseAppointmentCount", () => {
  it("lê quantos agendamentos impedem a exclusão do serviço", () => {
    expect(
      parseAppointmentCount([
        "Não é possível excluir este serviço porque existem registros vinculados: 30 agendamentos. Inative-o (active: false).",
      ])
    ).toBe(30)
    expect(parseAppointmentCount(["… registros vinculados: 1 agendamento. Inative-o (active: false)."])).toBe(1)
  })

  it("devolve null quando a mensagem não detalha", () => {
    expect(parseAppointmentCount(["Não é possível excluir este serviço porque existem registros vinculados."])).toBeNull()
  })
})

describe("parseCategoryBlocker", () => {
  it("lê os serviços vinculados, com parênteses no nome", () => {
    expect(parseCategoryBlocker([`${PREFIX} 2 serviços (Coloração (tintura), Luzes / Mechas).`])).toEqual({
      count: 2,
      names: ["Coloração (tintura)", "Luzes / Mechas"],
    })
  })

  it("descarta o 'e mais N'", () => {
    expect(parseCategoryBlocker([`${PREFIX} 7 serviços (A, B, C, D, E e mais 2).`])).toEqual({
      count: 7,
      names: ["A", "B", "C", "D", "E"],
    })
  })

  it("devolve null quando a mensagem não detalha", () => {
    expect(parseCategoryBlocker(["Não é possível excluir esta categoria porque existem registros vinculados."])).toBeNull()
  })
})

describe("textos das telas 15b e 17b", () => {
  it("descreve os serviços vinculados", () => {
    expect(describeLinkedServices(1)).toBe("1 serviço vinculado")
    expect(describeLinkedServices(4)).toBe("4 serviços vinculados")
  })

  it("orienta o que fazer antes de excluir a categoria", () => {
    expect(categoryBlockerInstruction({ count: 2, names: ["Coloração", "Luzes/Mechas"] })).toBe(
      "Reatribua ou exclua os 2 serviços vinculados (Coloração, Luzes/Mechas) antes de excluir esta categoria."
    )
    expect(categoryBlockerInstruction({ count: 1, names: ["Corte"] })).toBe(
      "Reatribua ou exclua o serviço vinculado (Corte) antes de excluir esta categoria."
    )
    expect(categoryBlockerInstruction({ count: 8, names: ["A", "B", "C", "D", "E"] })).toBe(
      "Reatribua ou exclua os 8 serviços vinculados (A, B, C, D, E e mais 3) antes de excluir esta categoria."
    )
    expect(categoryBlockerInstruction(null)).toBe(
      "Reatribua ou exclua os serviços vinculados antes de excluir esta categoria."
    )
  })

  it("explica por que o serviço não pode ser excluído", () => {
    expect(serviceBlockerInstruction("Coloração", 30)).toBe(
      "Somente serviços sem agendamentos vinculados podem ser excluídos. Coloração possui 30 agendamentos vinculados."
    )
    expect(serviceBlockerInstruction("Coloração", null)).toBe(
      "Somente serviços sem agendamentos vinculados podem ser excluídos."
    )
  })
})
