import type { AuditLog } from "../types/audit-log"
import { actionLabel } from "./catalog"
import { authorName } from "./format"

/** Remove acentos e caixa para a busca ("olivia" encontra "Olívia"). */
function normalize(text: string) {
  return text.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase().trim()
}

/**
 * Busca por usuário (nome ou e-mail), módulo, ação, registro afetado ou descrição. A API não
 * busca por texto: a busca vale para os registros da página carregada.
 */
export function searchLogs(logs: AuditLog[], search: string): AuditLog[] {
  const term = normalize(search)
  if (!term) return logs

  return logs.filter((log) =>
    [authorName(log.user), log.user.email ?? "", log.module, log.action, actionLabel(log.action), log.target?.name ?? "", log.description]
      .some((text) => normalize(text).includes(term))
  )
}
