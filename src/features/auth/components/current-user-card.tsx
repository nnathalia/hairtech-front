import { Avatar } from "@/shared/components/ui/avatar"

import { getCurrentUser } from "../services/current-user"
import { getRoleLabel } from "../utils/role-label"
import { LogoutButton } from "./logout-button"

/**
 * Usuário logado + botão Sair. Valida a sessão na API (`getCurrentUser`),
 * então deve ficar dentro de um `<Suspense>`.
 */
async function CurrentUserCard() {
  const user = await getCurrentUser()

  return (
    <div className="flex w-full max-w-95 items-center gap-3 rounded-xl border border-border bg-surface p-4 text-left shadow-sm">
      <Avatar name={user.name} />
      <div className="flex min-w-0 flex-1 flex-col">
        <span className="truncate ht-h3 text-ink">{user.name}</span>
        <span className="truncate text-xs text-subtle">
          {getRoleLabel(user.role)} · {user.email}
        </span>
      </div>
      <LogoutButton variant="ghost" />
    </div>
  )
}

/** Placeholder do `CurrentUserCard` enquanto a sessão é validada. */
function CurrentUserCardSkeleton() {
  return (
    <div
      aria-hidden
      className="flex w-full max-w-95 items-center gap-3 rounded-xl border border-border bg-surface p-4 shadow-sm"
    >
      <span className="size-9 animate-pulse rounded-full bg-muted" />
      <span className="flex flex-1 flex-col gap-2">
        <span className="h-3.5 w-32 animate-pulse rounded bg-muted" />
        <span className="h-3 w-48 animate-pulse rounded bg-muted" />
      </span>
    </div>
  )
}

export { CurrentUserCard, CurrentUserCardSkeleton }
