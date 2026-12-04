import { NotificationBell } from "@/features/notifications"
import { GlobalSearch } from "@/features/search"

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
        {showSearch && <GlobalSearch />}
        {actions}
        {/* Painel de notificações: tela 27 (RF28). */}
        <NotificationBell />
      </div>
    </header>
  )
}

export { PageHeader }
