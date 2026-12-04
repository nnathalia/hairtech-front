import { unstable_rethrow } from "next/navigation"

import { ApiError, getCurrentUser } from "@/features/auth"
import { AccessDeniedDialog } from "@/features/users"

import { listCategories } from "../services/categories-api"
import { listServices } from "../services/services-api"
import { withServices } from "../utils/filter-catalog"
import { CategoriesList } from "./categories-list"

const PAGE = { page: "Categorias", article: "a" } as const

/**
 * Busca as categorias e os serviços (para a contagem de cada card e o
 * bloqueio de exclusão) e entrega à lista interativa. Lê a sessão, então deve
 * ficar dentro de um `<Suspense>`. Só o Administrador gerencia o catálogo; os
 * outros perfis veem a tela 08 / 08b.
 */
async function CategoriesSection() {
  const currentUser = await getCurrentUser()
  if (currentUser.role !== "ADMIN") return <AccessDeniedDialog {...PAGE} user={currentUser} />

  const data = await loadCategoriesData()
  if (!data) return <AccessDeniedDialog {...PAGE} user={currentUser} />

  const [categories, services] = data
  return <CategoriesList categories={withServices(categories, services)} />
}

/** Dados da tela; `null` quando a API recusa o acesso (403). */
async function loadCategoriesData() {
  try {
    return await Promise.all([listCategories(), listServices()])
  } catch (error) {
    unstable_rethrow(error)
    // O perfil pode ter mudado depois do login: a API é quem decide.
    if (error instanceof ApiError && error.status === 403) return null
    throw error
  }
}

/** Placeholder enquanto os cards carregam. */
function CategoriesSectionSkeleton() {
  return (
    <div aria-hidden className="flex flex-col gap-3.5">
      <div className="flex items-center gap-2.5">
        <span className="h-10 w-70 animate-pulse rounded-sm bg-muted" />
        <span className="ml-auto h-3.5 w-40 animate-pulse rounded bg-muted" />
      </div>
      <div className="grid grid-cols-1 gap-3.5 lg:grid-cols-2">
        {Array.from({ length: 4 }, (_, index) => (
          <div
            key={index}
            className="flex items-start gap-3.5 rounded-lg border border-l-3 border-border border-l-muted bg-surface p-4.5 shadow-sm"
          >
            <span className="size-9 animate-pulse rounded-[9px] bg-muted" />
            <div className="flex flex-1 flex-col gap-2">
              <span className="h-4 w-32 animate-pulse rounded bg-muted" />
              <span className="h-3 w-56 animate-pulse rounded bg-muted" />
              <span className="mt-1 h-5.5 w-36 animate-pulse rounded-full bg-muted" />
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export { CategoriesSection, CategoriesSectionSkeleton }
