import { pluralize } from "@/shared/utils/text"

import type { CategoryBlocker } from "../types/service"

/** Quantos nomes de serviço citar na tela 17b, como a API faz. */
export const NAMES_SHOWN = 5

/**
 * O 409 de `DELETE /services/:id` diz quantos agendamentos usam o serviço:
 * "Não é possível excluir este serviço porque existem registros vinculados:
 * 30 agendamentos. Inative-o (active: false)."
 */
export function parseAppointmentCount(messages: string[]): number | null {
  for (const message of messages) {
    const match = /(\d+)\s+agendamentos?\b/i.exec(message)
    if (match) return Number(match[1])
  }
  return null
}

/**
 * O 409 de `DELETE /categories/:id` diz quais serviços usam a categoria:
 * "… registros vinculados: 7 serviços (Corte, Escova (longa), … e mais 2)."
 * Nomes de serviço podem ter parênteses, então a lista vai até o último ")".
 */
export function parseCategoryBlocker(messages: string[]): CategoryBlocker | null {
  for (const message of messages) {
    const match = /(\d+)\s+serviços?(?:\s+\((.*)\))?\.?\s*$/i.exec(message)
    if (!match) continue
    const names = (match[2] ?? "")
      .replace(/\s+e mais \d+$/i, "")
      .split(", ")
      .map((name) => name.trim())
      .filter(Boolean)
    return { count: Number(match[1]), names }
  }
  return null
}

/** "1 serviço vinculado", "2 serviços vinculados". */
export const describeLinkedServices = (count: number) => pluralize(count, "serviço vinculado", "serviços vinculados")

/** Orientação da tela 17b: o que fazer com os serviços antes de excluir a categoria. */
export function categoryBlockerInstruction(blocker: CategoryBlocker | null) {
  if (!blocker) return "Reatribua ou exclua os serviços vinculados antes de excluir esta categoria."

  const head = blocker.count === 1 ? "o serviço vinculado" : `os ${describeLinkedServices(blocker.count)}`
  const more = blocker.count - blocker.names.length
  const names =
    blocker.names.length > 0 ? ` (${blocker.names.join(", ")}${more > 0 ? ` e mais ${more}` : ""})` : ""
  return `Reatribua ou exclua ${head}${names} antes de excluir esta categoria.`
}

/** Orientação da tela 15b: por que o serviço não pode ser excluído. */
export function serviceBlockerInstruction(serviceName: string, appointments: number | null) {
  const rule = "Somente serviços sem agendamentos vinculados podem ser excluídos."
  if (!appointments) return rule
  return `${rule} ${serviceName} possui ${pluralize(appointments, "agendamento vinculado", "agendamentos vinculados")}.`
}
