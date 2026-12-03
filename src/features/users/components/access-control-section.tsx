import { unstable_rethrow } from "next/navigation"

import { ApiError, getCurrentUser } from "@/features/auth"

import { listUsers } from "../services/users-api"
import { countActiveByRole, PERMISSIONS } from "../utils/permissions"
import { AccessDeniedDialog } from "./access-denied-dialog"
import { PermissionsMatrix } from "./permissions-matrix"

const PAGE = { page: "Controle de Acesso", article: "o" } as const

/**
 * Tela 07 · Matriz de permissões (apenas Administrador). Lê a sessão, então
 * deve ficar dentro de um `<Suspense>`. Outros perfis veem a tela 08 / 08b.
 */
async function AccessControlSection() {
  const currentUser = await getCurrentUser()
  if (currentUser.role !== "ADMIN") return <AccessDeniedDialog {...PAGE} user={currentUser} />

  const users = await loadUsers()
  if (!users) return <AccessDeniedDialog {...PAGE} user={currentUser} />
  return <PermissionsMatrix counts={countActiveByRole(users)} />
}

/** Usuários para a contagem por perfil; `null` quando a API recusa o acesso (403). */
async function loadUsers() {
  try {
    return await listUsers()
  } catch (error) {
    unstable_rethrow(error)
    // O perfil pode ter mudado depois do login: a API é quem decide.
    if (error instanceof ApiError && error.status === 403) return null
    throw error
  }
}

/** Placeholder enquanto a matriz carrega. */
function AccessControlSectionSkeleton() {
  return (
    <div aria-hidden className="flex flex-col items-start gap-4.5 lg:flex-row">
      <div className="flex w-full flex-1 flex-col rounded-lg border border-border bg-surface shadow-sm">
        {Array.from({ length: Math.min(PERMISSIONS.length, 10) }, (_, index) => (
          <div key={index} className="flex items-center gap-3 border-b border-divider px-5 py-3 last:border-0">
            <span className="h-3.5 w-56 animate-pulse rounded bg-muted" />
            <span className="ml-auto h-5 w-60 animate-pulse rounded bg-muted" />
          </div>
        ))}
      </div>
      <div className="flex w-full flex-col gap-3 lg:w-78">
        {Array.from({ length: 3 }, (_, index) => (
          <span key={index} className="h-32 animate-pulse rounded-lg bg-muted" />
        ))}
      </div>
    </div>
  )
}

export { AccessControlSection, AccessControlSectionSkeleton }
