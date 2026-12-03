import { getCurrentUser } from "@/features/auth"

import { listCustomers } from "../services/customers-api"
import { canManageCustomers } from "../utils/access"
import { CustomersList } from "./customers-list"

/**
 * Busca os clientes na API e entrega à lista interativa. Lê a sessão, então
 * deve ficar dentro de um `<Suspense>`. Todos os perfis consultam; o
 * Profissional recebe só os clientes dos próprios agendamentos (RN07).
 */
async function CustomersSection() {
  const [currentUser, customers] = await Promise.all([getCurrentUser(), listCustomers()])
  return <CustomersList customers={customers} canManage={canManageCustomers(currentUser.role)} />
}

/** Mostra o conteúdo só para quem pode gerenciar clientes. Lê a sessão: use dentro de `<Suspense>`. */
async function CanManageCustomers({ children }: { children: React.ReactNode }) {
  const currentUser = await getCurrentUser()
  return canManageCustomers(currentUser.role) ? children : null
}

/** Placeholder enquanto a lista carrega. */
function CustomersSectionSkeleton() {
  return (
    <div aria-hidden className="flex flex-col gap-3.5">
      <div className="flex items-center gap-2.5">
        <span className="h-10 w-70 animate-pulse rounded-sm bg-muted" />
        <span className="h-8.5 w-44 animate-pulse rounded-full bg-muted" />
      </div>
      <div className="flex flex-col rounded-lg border border-border bg-surface shadow-sm">
        {Array.from({ length: 8 }, (_, index) => (
          <div key={index} className="flex items-center gap-3 border-b border-divider px-4 py-3.25 last:border-0">
            <span className="size-9 animate-pulse rounded-full bg-muted" />
            <span className="h-3.5 w-40 animate-pulse rounded bg-muted" />
            <span className="ml-auto h-3.5 w-64 animate-pulse rounded bg-muted" />
          </div>
        ))}
      </div>
    </div>
  )
}

export { CanManageCustomers, CustomersSection, CustomersSectionSkeleton }
