import { io } from "next/cache"
import { unstable_rethrow } from "next/navigation"

import { ApiError, getCurrentUser } from "@/features/auth"
import { AccessDeniedDialog } from "@/features/users"

import { getBilling } from "../services/billing-api"
import type { BillingPeriod } from "../types/billing"
import { parseBillingPeriod, todayInTimeZone } from "../utils/billing-period"
import { BillingDashboard } from "./billing-dashboard"

const PAGE = { page: "Relatório de Faturamento", article: "o" } as const

type BillingSectionProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}

/**
 * Busca o faturamento do período da URL. Lê a sessão e a URL, então deve
 * ficar dentro de um `<Suspense>`. Só o Administrador vê o faturamento (RN18);
 * os outros perfis veem a tela 08 / 08b (a API também recusa com 403).
 */
async function BillingSection({ searchParams }: BillingSectionProps) {
  const [currentUser, params] = await Promise.all([getCurrentUser(), searchParams])
  if (currentUser.role !== "ADMIN") return <AccessDeniedDialog {...PAGE} user={currentUser} />

  // A data de hoje muda a cada requisição: fica fora de qualquer prerender.
  await io()
  const today = todayInTimeZone()
  const period = parseBillingPeriod(params, today)
  const billing = await loadBilling(period)
  if (!billing) return <AccessDeniedDialog {...PAGE} user={currentUser} />

  // A chave remonta o painel a cada período: o agrupamento escolhido volta ao padrão.
  return <BillingDashboard key={`${period.dateFrom}:${period.dateTo}`} billing={billing} today={today} />
}

/** Faturamento do período; `null` quando a API recusa o acesso (403). */
async function loadBilling(period: BillingPeriod) {
  try {
    return await getBilling(period)
  } catch (error) {
    unstable_rethrow(error)
    // O perfil pode ter mudado depois do login: a API é quem decide.
    if (error instanceof ApiError && error.status === 403) return null
    throw error
  }
}

/** Placeholder enquanto o faturamento carrega. */
function BillingSectionSkeleton() {
  return (
    <div aria-hidden className="flex flex-col gap-5 xl:min-h-0 xl:flex-1">
      <div className="flex flex-wrap items-center gap-3">
        <span className="h-10 w-78 animate-pulse rounded-lg bg-muted" />
        <span className="ml-auto h-9.5 w-42 animate-pulse rounded-sm bg-muted" />
        <span className="h-9.5 w-42 animate-pulse rounded-sm bg-muted" />
        <span className="h-9.5 w-32 animate-pulse rounded-lg bg-muted" />
      </div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }, (_, index) => (
          <span key={index} className="h-38 animate-pulse rounded-xl border border-border bg-surface" />
        ))}
      </div>
      <div className="grid items-start gap-5 xl:min-h-0 xl:flex-1 xl:grid-cols-[minmax(0,1fr)_--spacing(109)] xl:grid-rows-[minmax(0,1fr)]">
        <span className="h-102 animate-pulse rounded-xl border border-border bg-surface xl:h-full xl:min-h-80" />
        <span className="h-119 animate-pulse rounded-xl border border-border bg-surface xl:h-full xl:min-h-80" />
      </div>
    </div>
  )
}

export { BillingSection, BillingSectionSkeleton }
