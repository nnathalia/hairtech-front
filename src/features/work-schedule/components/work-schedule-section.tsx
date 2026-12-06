import { unstable_rethrow } from "next/navigation"

import { ApiError, getCurrentUser } from "@/features/auth"
import { listProfessionals } from "@/features/professionals"
import { AccessDeniedDialog } from "@/features/users"

import { getMyWorkSchedule } from "../services/work-schedule-api"
import { MyWorkScheduleEditor } from "./my-work-schedule-editor"
import { WorkScheduleViewer } from "./work-schedule-viewer"

/** `null` quando a API recusa o acesso (403): o perfil pode ter mudado depois do login. */
async function orForbidden<T>(load: () => Promise<T>): Promise<T | null> {
  try {
    return await load()
  } catch (error) {
    unstable_rethrow(error)
    if (error instanceof ApiError && error.status === 403) return null
    throw error
  }
}

/**
 * Tela 09 · Consulta da jornada de cada profissional (RF17). Lê a sessão, então
 * deve ficar dentro de um `<Suspense>`. O Administrador e a Recepcionista
 * consultam (a Recepcionista, para escolher o profissional do agendamento); o
 * Profissional vê a tela 08 / 08b e usa a Minha Jornada.
 */
async function WorkScheduleSection() {
  const page = { page: "Jornada de trabalho", article: "a" } as const
  const currentUser = await getCurrentUser()
  if (currentUser.role !== "ADMIN" && currentUser.role !== "RECEPTIONIST") {
    return <AccessDeniedDialog {...page} user={currentUser} />
  }

  const professionals = await orForbidden(listProfessionals)
  if (!professionals) return <AccessDeniedDialog {...page} user={currentUser} />

  return <WorkScheduleViewer professionals={professionals} viewerRole={currentUser.role} />
}

/**
 * Tela 29 · Minha Jornada: o profissional logado informa as próprias faixas.
 * Lê a sessão, então deve ficar dentro de um `<Suspense>`. Os outros perfis
 * veem a tela 08 / 08b.
 */
async function MyWorkScheduleSection() {
  const page = { page: "Minha Jornada de Trabalho", article: "a" } as const
  const currentUser = await getCurrentUser()
  if (currentUser.role !== "PROFESSIONAL") return <AccessDeniedDialog {...page} user={currentUser} />

  const schedule = await orForbidden(getMyWorkSchedule)
  if (!schedule) return <AccessDeniedDialog {...page} user={currentUser} />

  return <MyWorkScheduleEditor name={currentUser.name} initialSchedule={schedule} />
}

/** Linhas da semana enquanto a jornada carrega. */
function WeekSkeleton() {
  return (
    <div className="flex flex-col rounded-lg border border-border bg-surface">
      <div className="flex items-center gap-3 border-b border-border px-4 py-3.5">
        <span className="size-9 animate-pulse rounded-full bg-muted" />
        <div className="flex flex-1 flex-col gap-1.5">
          <span className="h-3.5 w-40 animate-pulse rounded bg-muted" />
          <span className="h-3 w-48 animate-pulse rounded bg-muted" />
        </div>
      </div>
      <div className="flex flex-col px-4 pb-4">
        {Array.from({ length: 7 }, (_, index) => (
          <div key={index} className="flex items-center gap-4 border-b border-divider py-3.75 last:border-0">
            <span className="h-3.5 w-17 animate-pulse rounded bg-muted" />
            <span className="h-8 w-32 animate-pulse rounded-md bg-muted" />
            <span className="h-8 w-32 animate-pulse rounded-md bg-muted" />
          </div>
        ))}
      </div>
    </div>
  )
}

/** Placeholder da tela 09: lista de profissionais e a semana. */
function WorkScheduleSectionSkeleton() {
  return (
    <div aria-hidden className="flex flex-col items-start gap-4 lg:flex-row">
      <div className="flex w-full flex-col gap-2 rounded-lg border border-border bg-surface p-3 lg:w-62">
        {Array.from({ length: 4 }, (_, index) => (
          <div key={index} className="flex items-center gap-2.75 px-1 py-1.5">
            <span className="size-9 animate-pulse rounded-full bg-muted" />
            <span className="h-3.5 w-32 animate-pulse rounded bg-muted" />
          </div>
        ))}
      </div>
      <div className="w-full flex-1">
        <WeekSkeleton />
      </div>
    </div>
  )
}

/** Placeholder da tela 29. */
function MyWorkScheduleSectionSkeleton() {
  return (
    <div aria-hidden>
      <WeekSkeleton />
    </div>
  )
}

export { MyWorkScheduleSection, MyWorkScheduleSectionSkeleton, WorkScheduleSection, WorkScheduleSectionSkeleton }
