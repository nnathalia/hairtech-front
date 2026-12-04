import { io } from "next/cache"
import { unstable_rethrow } from "next/navigation"

import { ApiError, getCurrentUser } from "@/features/auth"
import { AccessDeniedDialog, listUsers } from "@/features/users"

import { listAuditLogs } from "../services/audit-api"
import type { AuditFilters, AuditUserOption } from "../types/audit-log"
import { parseAuditFilters, todayInTimeZone } from "../utils/audit-filters"
import { AuditLogList } from "./audit-log-list"

const PAGE = { page: "Auditoria", article: "a" } as const

type AuditSectionProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}

/**
 * Busca a página da auditoria com os filtros da URL. Lê a sessão e a URL,
 * então deve ficar dentro de um `<Suspense>`. Só o Administrador consulta a
 * auditoria; os outros perfis veem a tela 08 / 08b (a API também recusa com 403).
 */
async function AuditSection({ searchParams }: AuditSectionProps) {
  const [currentUser, params] = await Promise.all([getCurrentUser(), searchParams])
  if (currentUser.role !== "ADMIN") return <AccessDeniedDialog {...PAGE} user={currentUser} />

  // A data de hoje muda a cada requisição: fica fora de qualquer prerender.
  await io()
  const today = todayInTimeZone()
  const filters = parseAuditFilters(params, today)
  const data = await loadAuditData(filters)
  if (!data) return <AccessDeniedDialog {...PAGE} user={currentUser} />

  const [logs, users] = data
  return (
    // A chave remonta a lista a cada consulta: a busca e o detalhe aberto valem para a página carregada.
    <AuditLogList
      key={JSON.stringify(filters)}
      logs={logs.data}
      meta={logs.meta}
      filters={filters}
      today={today}
      users={users}
    />
  )
}

/** Dados da tela; `null` quando a API recusa o acesso (403). */
async function loadAuditData(filters: AuditFilters) {
  try {
    const [logs, users] = await Promise.all([listAuditLogs(filters), listUsers()])
    const options: AuditUserOption[] = users
      .map(({ id, name }) => ({ id, name }))
      .sort((a, b) => a.name.localeCompare(b.name, "pt-BR"))
    return [logs, options] as const
  } catch (error) {
    unstable_rethrow(error)
    // O perfil pode ter mudado depois do login: a API é quem decide.
    if (error instanceof ApiError && error.status === 403) return null
    throw error
  }
}

/** Placeholder enquanto a auditoria carrega. */
function AuditSectionSkeleton() {
  return (
    <div aria-hidden className="flex flex-col gap-4">
      <div className="flex flex-col gap-3">
        <span className="h-10 w-full animate-pulse rounded-sm bg-muted" />
        <div className="flex gap-2.5">
          {Array.from({ length: 6 }, (_, index) => (
            <span key={index} className="h-9 w-32 animate-pulse rounded-full bg-muted" />
          ))}
        </div>
      </div>
      <div className="flex flex-col rounded-lg border border-border bg-surface shadow-sm">
        {Array.from({ length: 8 }, (_, index) => (
          <div key={index} className="flex items-center gap-3 border-b border-divider px-4 py-3 last:border-0">
            <span className="size-9 animate-pulse rounded-full bg-muted" />
            <span className="h-3.5 w-40 animate-pulse rounded bg-muted" />
            <span className="ml-auto h-3.5 w-80 animate-pulse rounded bg-muted" />
          </div>
        ))}
      </div>
    </div>
  )
}

export { AuditSection, AuditSectionSkeleton }
