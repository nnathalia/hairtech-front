import { Search } from "lucide-react"

import { NotificationBell } from "@/features/notifications"

type PageHeaderProps = {
  title: string
  description?: string
  /** Exibe o campo de busca global ("Buscar clientes, agendamentos…"). */
  showSearch?: boolean
  /** Ação principal da tela (ex.: "Novo usuário"). */
  actions?: React.ReactNode
}

/** Barra superior das telas do painel: título, busca global, ação e notificações. */
function PageHeader({ title, description, showSearch = false, actions }: PageHeaderProps) {
  return (
    <header className="sticky top-0 z-10 flex h-16.5 shrink-0 items-center gap-4 border-b border-border bg-surface px-7.5">
      <div className="flex min-w-0 flex-col gap-px">
        <h1 className="truncate font-heading text-xl font-bold tracking-[-0.02em] text-ink">{title}</h1>
        {description && <p className="truncate text-[12.5px] text-subtle">{description}</p>}
      </div>

      <div className="ml-auto flex items-center gap-4">
        {showSearch && (
          // Busca global: o visual já está aqui; a busca em si chega com as telas de clientes e agenda.
          <label className="flex h-9.5 w-75 items-center gap-2.25 rounded-sm border border-border bg-canvas px-3 text-subtle-2 focus-within:border-green focus-within:ring-3 focus-within:ring-green/15">
            <Search aria-hidden className="size-4 shrink-0" />
            <input
              type="search"
              aria-label="Buscar clientes e agendamentos"
              placeholder="Buscar clientes, agendamentos…"
              className="min-w-0 flex-1 bg-transparent text-[13.5px] text-ink outline-none placeholder:text-subtle-2"
            />
          </label>
        )}
        {actions}
        {/* Painel de notificações: tela 27 (RF28). */}
        <NotificationBell />
      </div>
    </header>
  )
}

export { PageHeader }
