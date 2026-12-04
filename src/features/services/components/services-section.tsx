import { unstable_rethrow } from "next/navigation"

import { ApiError, getCurrentUser } from "@/features/auth"
import { listSpecialties } from "@/features/specialties"
import { AccessDeniedDialog } from "@/features/users"

import { listCategories } from "../services/categories-api"
import { listServices } from "../services/services-api"
import { ServicesList } from "./services-list"

const PAGE = { page: "Serviços", article: "a" } as const

/**
 * Busca os serviços, as categorias (filtro e modal) e as especialidades
 * (modal) e entrega à lista interativa. Lê a sessão, então deve ficar dentro
 * de um `<Suspense>`. Só o Administrador gerencia o catálogo; os outros
 * perfis veem a tela 08 / 08b.
 */
async function ServicesSection() {
  const currentUser = await getCurrentUser()
  if (currentUser.role !== "ADMIN") return <AccessDeniedDialog {...PAGE} user={currentUser} />

  const data = await loadServicesData()
  if (!data) return <AccessDeniedDialog {...PAGE} user={currentUser} />

  const [services, categories, specialties] = data
  return (
    <ServicesList
      services={services}
      categories={categories.map(({ id, name }) => ({ id, name }))}
      specialties={specialties.map(({ id, name }) => ({ id, name }))}
    />
  )
}

/** Dados da tela; `null` quando a API recusa o acesso (403). */
async function loadServicesData() {
  try {
    return await Promise.all([listServices(), listCategories(), listSpecialties()])
  } catch (error) {
    unstable_rethrow(error)
    // O perfil pode ter mudado depois do login: a API é quem decide.
    if (error instanceof ApiError && error.status === 403) return null
    throw error
  }
}

/** Placeholder enquanto a lista carrega. */
function ServicesSectionSkeleton() {
  return (
    <div aria-hidden className="flex flex-col gap-3.5">
      <div className="flex items-center gap-2.5">
        <span className="h-10 w-70 animate-pulse rounded-sm bg-muted" />
        <span className="h-8.5 w-36 animate-pulse rounded-full bg-muted" />
        <span className="ml-auto h-3.5 w-36 animate-pulse rounded bg-muted" />
      </div>
      <div className="flex flex-col rounded-lg border border-border bg-surface shadow-sm">
        {Array.from({ length: 6 }, (_, index) => (
          <div key={index} className="flex items-center gap-3 border-b border-divider px-4 py-3.25 last:border-0">
            <span className="size-8 animate-pulse rounded-[8px] bg-muted" />
            <span className="h-3.5 w-40 animate-pulse rounded bg-muted" />
            <span className="ml-auto h-3.5 w-80 animate-pulse rounded bg-muted" />
          </div>
        ))}
      </div>
    </div>
  )
}

export { ServicesSection, ServicesSectionSkeleton }
