import type { DeletionBlocker } from "../types/specialty"

/**
 * O 409 de `DELETE /specialties/:id` diz o que usa a especialidade:
 * "Não é possível excluir esta especialidade porque existem registros
 * vinculados: 2 serviços (Mechas, Tintura) e 2 profissionais (Evie Sage,
 * Nazeera Ibrahim)." — até 5 nomes de cada, com "e mais N" no fim.
 *
 * Nomes de serviço podem ter parênteses ("Coloração (tintura)"), então a lista
 * de serviços vai até o " e N profissionais" seguinte ou até o ponto final.
 */
const SERVICES_PATTERN = /(\d+)\s+serviços?(?:\s+\((.*?)\))?(?=\s+e\s+\d+\s+profissiona|\.?\s*$)/i
const PROFESSIONALS_PATTERN = /(\d+)\s+profissionais|(\d+)\s+profissional/i

/** "Ana, Bia e mais 2" → ["Ana", "Bia"]. */
function splitNames(list: string | undefined) {
  if (!list) return []
  return list
    .replace(/\s+e mais \d+$/i, "")
    .split(", ")
    .map((name) => name.trim())
    .filter(Boolean)
}

function parseProfessionals(message: string): DeletionBlocker | null {
  const match = PROFESSIONALS_PATTERN.exec(message)
  if (!match) return null
  const count = Number(match[1] ?? match[2])
  // Nomes de pessoas não têm parênteses: a lista vai até o primeiro ")".
  const after = message.slice(match.index + match[0].length)
  const names = /^\s*\(([^()]*)\)/.exec(after)?.[1]
  return { kind: "professionals", count, names: splitNames(names) }
}

function parseServices(message: string): DeletionBlocker | null {
  const match = SERVICES_PATTERN.exec(message)
  if (!match) return null
  return { kind: "services", count: Number(match[1]), names: splitNames(match[2]) }
}

/** Serviços e profissionais que impedem a exclusão; vazio se a mensagem não detalhar. */
export function parseDeletionBlockers(messages: string[]): DeletionBlocker[] {
  for (const message of messages) {
    const blockers = [parseServices(message), parseProfessionals(message)].filter(
      (blocker): blocker is DeletionBlocker => blocker !== null && blocker.count > 0
    )
    if (blockers.length > 0) return blockers
  }
  return []
}

const NOUNS: Record<DeletionBlocker["kind"], { singular: string; plural: string }> = {
  services: { singular: "serviço vinculado", plural: "serviços vinculados" },
  professionals: { singular: "profissional vinculado", plural: "profissionais vinculados" },
}

/** "2 profissionais vinculados", "1 serviço vinculado". */
export function describeBlocker({ kind, count }: DeletionBlocker) {
  const noun = NOUNS[kind]
  return `${count} ${count === 1 ? noun.singular : noun.plural}`
}

/** "do serviço vinculado (Corte)", "dos 2 profissionais vinculados (Ana, Bia)". */
function fromBlocker(blocker: DeletionBlocker) {
  const head = blocker.count === 1 ? `do ${NOUNS[blocker.kind].singular}` : `dos ${describeBlocker(blocker)}`
  if (blocker.names.length === 0) return head
  const more = blocker.count - blocker.names.length
  return `${head} (${blocker.names.join(", ")}${more > 0 ? ` e mais ${more}` : ""})`
}

/** Orientação da tela 10b: de onde tirar a especialidade antes de excluí-la. */
export function blockersInstruction(blockers: DeletionBlocker[]) {
  if (blockers.length === 0) {
    return "Remova esta especialidade dos serviços e profissionais que a utilizam antes de excluí-la."
  }
  return `Remova esta especialidade ${blockers.map(fromBlocker).join(" e ")} antes de excluí-la.`
}

/** "profissionais vinculados", "serviços ou profissionais vinculados" (texto da tela 10b). */
export function blockersSubject(blockers: DeletionBlocker[]) {
  const kinds = new Set(blockers.map((blocker) => blocker.kind))
  if (kinds.size === 1) return kinds.has("services") ? "serviços vinculados" : "profissionais vinculados"
  return "serviços ou profissionais vinculados"
}
