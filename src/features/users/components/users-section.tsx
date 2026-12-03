import { unstable_rethrow } from "next/navigation"

import { ApiError, getCurrentUser } from "@/features/auth"

import { listSpecialties, listUsers } from "../services/users-api"
import { AccessDeniedDialog } from "./access-denied-dialog"
import { UsersList } from "./users-list"

const PAGE = { page: "Gestão de Usuários", article: "a" } as const

/**
 * Busca os usuários na API e entrega à lista interativa. Lê a sessão, então
 * deve ficar dentro de um `<Suspense>`. Só o Administrador vê a lista; os
 * outros perfis veem a tela 08 / 08b (a API também recusa com 403).
 */
async function UsersSection() {
  const currentUser = await getCurrentUser()
  if (currentUser.role !== "ADMIN") return <AccessDeniedDialog {...PAGE} user={currentUser} />

  const data = await loadUsersData()
  if (!data) return <AccessDeniedDialog {...PAGE} user={currentUser} />

  const [users, specialties] = data
  return <UsersList users={users} currentUserId={currentUser.id} specialties={specialties} />
}

/** Dados da tela; `null` quando a API recusa o acesso (403). */
async function loadUsersData() {
  try {
    return await Promise.all([listUsers(), listSpecialties()])
  } catch (error) {
    unstable_rethrow(error)
    // O perfil pode ter mudado depois do login: a API é quem decide.
    if (error instanceof ApiError && error.status === 403) return null
    throw error
  }
}

/** Mostra o conteúdo só para o Administrador. Lê a sessão: use dentro de `<Suspense>`. */
async function AdminOnly({ children }: { children: React.ReactNode }) {
  const currentUser = await getCurrentUser()
  return currentUser.role === "ADMIN" ? children : null
}

/** Placeholder enquanto a lista carrega. */
function UsersSectionSkeleton() {
  return (
    <div aria-hidden className="flex flex-col gap-3.5">
      <div className="flex items-center gap-2.5">
        <span className="h-10 w-70 animate-pulse rounded-sm bg-muted" />
        <span className="h-8.5 w-32 animate-pulse rounded-full bg-muted" />
        <span className="h-8.5 w-32 animate-pulse rounded-full bg-muted" />
      </div>
      <div className="flex flex-col rounded-lg border border-border bg-surface shadow-sm">
        {Array.from({ length: 6 }, (_, index) => (
          <div key={index} className="flex items-center gap-3 border-b border-divider px-4 py-3.25 last:border-0">
            <span className="size-9 animate-pulse rounded-full bg-muted" />
            <span className="h-3.5 w-40 animate-pulse rounded bg-muted" />
            <span className="ml-auto h-3.5 w-48 animate-pulse rounded bg-muted" />
          </div>
        ))}
      </div>
    </div>
  )
}

export { AdminOnly, UsersSection, UsersSectionSkeleton }
