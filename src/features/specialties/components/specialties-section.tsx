import { unstable_rethrow } from "next/navigation"

import { ApiError, getCurrentUser } from "@/features/auth"
import { listProfessionals, type Professional } from "@/features/professionals"
import { AccessDeniedDialog } from "@/features/users"

import { listSpecialties } from "../services/specialties-api"
import type { Specialty, SpecialtyRow } from "../types/specialty"
import { SpecialtiesList } from "./specialties-list"

const PAGE = { page: "Especialidades", article: "a" } as const

/**
 * Busca as especialidades e os profissionais (para a coluna Profissionais) e
 * entrega à lista interativa. Lê a sessão, então deve ficar dentro de um
 * `<Suspense>`. Só o Administrador gerencia especialidades; os outros perfis
 * veem a tela 08 / 08b.
 */
async function SpecialtiesSection() {
  const currentUser = await getCurrentUser()
  if (currentUser.role !== "ADMIN") return <AccessDeniedDialog {...PAGE} user={currentUser} />

  const data = await loadSpecialtiesData()
  if (!data) return <AccessDeniedDialog {...PAGE} user={currentUser} />

  const [specialties, professionals] = data
  return <SpecialtiesList specialties={withProfessionals(specialties, professionals)} />
}

/** Dados da tela; `null` quando a API recusa o acesso (403). */
async function loadSpecialtiesData() {
  try {
    return await Promise.all([listSpecialties(), listProfessionals()])
  } catch (error) {
    unstable_rethrow(error)
    // O perfil pode ter mudado depois do login: a API é quem decide.
    if (error instanceof ApiError && error.status === 403) return null
    throw error
  }
}

/** Junta a cada especialidade os profissionais (ativos) que a têm. */
function withProfessionals(specialties: Specialty[], professionals: Professional[]): SpecialtyRow[] {
  return specialties.map((specialty) => ({
    ...specialty,
    professionals: professionals
      .filter((professional) => professional.specialties.some(({ id }) => id === specialty.id))
      .map(({ id, name }) => ({ id, name })),
  }))
}

/** Placeholder enquanto a lista carrega. */
function SpecialtiesSectionSkeleton() {
  return (
    <div aria-hidden className="flex flex-col gap-3.5">
      <div className="flex items-center gap-2.5">
        <span className="h-10 w-70 animate-pulse rounded-sm bg-muted" />
        <span className="ml-auto h-3.5 w-44 animate-pulse rounded bg-muted" />
      </div>
      <div className="flex flex-col rounded-lg border border-border bg-surface shadow-sm">
        {Array.from({ length: 5 }, (_, index) => (
          <div key={index} className="flex items-center gap-3 border-b border-divider px-4 py-3.25 last:border-0">
            <span className="size-8 animate-pulse rounded-[8px] bg-muted" />
            <span className="h-3.5 w-40 animate-pulse rounded bg-muted" />
            <span className="ml-auto h-3.5 w-64 animate-pulse rounded bg-muted" />
          </div>
        ))}
      </div>
    </div>
  )
}

export { SpecialtiesSection, SpecialtiesSectionSkeleton }
