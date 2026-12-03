import { unstable_rethrow } from "next/navigation"

import { ApiError, getCurrentUser } from "@/features/auth"
import { AccessDeniedDialog } from "@/features/users"

import { getDefaultShift } from "../services/default-shift-api"
import { DefaultShiftEditor } from "./default-shift-editor"

const PAGE = { page: "Turno padrão", article: "o" } as const

/**
 * Carrega o turno padrão. Lê a sessão, então deve ficar dentro de um
 * `<Suspense>`. Só o Administrador configura o turno; os outros perfis veem a
 * tela 08 / 08b (a API também recusa com 403).
 */
async function DefaultShiftSection() {
  const currentUser = await getCurrentUser()
  if (currentUser.role !== "ADMIN") return <AccessDeniedDialog {...PAGE} user={currentUser} />

  const shift = await loadDefaultShift()
  if (!shift) return <AccessDeniedDialog {...PAGE} user={currentUser} />

  return <DefaultShiftEditor initialRanges={shift.timeRanges} />
}

/** Turno salvo; `null` quando a API recusa o acesso (403). */
async function loadDefaultShift() {
  try {
    return await getDefaultShift()
  } catch (error) {
    unstable_rethrow(error)
    // O perfil pode ter mudado depois do login: a API é quem decide.
    if (error instanceof ApiError && error.status === 403) return null
    throw error
  }
}

/** Placeholder enquanto o turno carrega. */
function DefaultShiftSectionSkeleton() {
  return (
    <div aria-hidden className="flex flex-col rounded-lg border border-border bg-surface">
      <div className="flex items-center gap-3 border-b border-border px-5 py-4">
        <div className="flex flex-1 flex-col gap-1.5">
          <span className="h-4 w-60 animate-pulse rounded bg-muted" />
          <span className="h-3 w-96 max-w-full animate-pulse rounded bg-muted" />
        </div>
        <span className="h-8.5 w-44 animate-pulse rounded-md bg-muted" />
      </div>
      <div className="flex flex-col gap-3.5 px-5.5 pt-4 pb-4.5">
        <div className="flex items-center gap-4">
          <span className="h-3.5 w-27 animate-pulse rounded bg-muted" />
          {Array.from({ length: 2 }, (_, index) => (
            <span key={index} className="h-8 w-36 animate-pulse rounded-md bg-muted" />
          ))}
        </div>
        <span className="h-10 w-full animate-pulse rounded-lg bg-muted" />
      </div>
    </div>
  )
}

export { DefaultShiftSection, DefaultShiftSectionSkeleton }
