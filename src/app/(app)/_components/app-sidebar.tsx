import { Settings } from "lucide-react"

import { getCurrentUser, getRoleLabel, LogoutButton } from "@/features/auth"
import { AppIcon } from "@/shared/components/brand/logo"
import { Avatar } from "@/shared/components/ui/avatar"
import { SuspenseReveal } from "@/shared/components/ui/suspense-reveal"

import { navGroupsFor } from "./nav-items"
import { NavLink } from "./nav-link"

/**
 * Menu lateral do painel (HT/Sidebar). A marca é estática; o menu e o
 * usuário dependem da sessão e chegam por streaming.
 */
function AppSidebar() {
  return (
    <aside className="sticky top-0 flex h-dvh w-62 shrink-0 flex-col bg-green-d px-4 pt-5.5 pb-4.5">
      <div className="flex items-center gap-2.75 px-2 pt-1 pb-5.5">
        <AppIcon size={38} glow={false} />
        <div className="flex flex-col gap-0.75">
          <span className="font-heading text-[17px] leading-none font-bold tracking-[-0.02em] text-white">
            HairTech
          </span>
          <span className="text-[11px] font-bold tracking-[0.04em] text-sidebar-muted uppercase">
            versão 1.0
          </span>
        </div>
      </div>

      <SuspenseReveal fallback={<SidebarSkeleton />}>
        <SidebarContent />
      </SuspenseReveal>
    </aside>
  )
}

async function SidebarContent() {
  const user = await getCurrentUser()

  return (
    <>
      <nav aria-label="Menu principal" className="flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto">
        {navGroupsFor(user.role).map((group) => (
          <div key={group.label} className="flex flex-col gap-1.5 pt-1.5">
            <span className="pl-2.5 text-[10.5px] leading-[1.2] font-bold tracking-[0.09em] text-sidebar-subtle uppercase">
              {group.label}
            </span>
            <ul className="flex flex-col gap-1.5">
              {group.items.map(({ href, label, icon: Icon, prefetchContent }) => (
                <li key={href}>
                  <NavLink href={href} prefetchContent={prefetchContent}>
                    <Icon aria-hidden />
                    {label}
                  </NavLink>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>

      <div className="flex flex-col gap-1.5 border-t border-white/8 pt-3.5">
        <NavLink href="/configuracoes">
          <Settings aria-hidden />
          Configurações
        </NavLink>
        <div className="flex items-center gap-2.5 px-2 py-1.75">
          <Avatar name={user.name} className="size-8.5 ring-0" />
          <div className="flex min-w-0 flex-1 flex-col gap-px">
            <span className="truncate text-[13px] font-semibold text-white">{user.name}</span>
            <span className="truncate text-[11px] text-sidebar-muted">{getRoleLabel(user.role)}</span>
          </div>
          <LogoutButton iconOnly />
        </div>
      </div>
    </>
  )
}

function SidebarSkeleton() {
  return (
    <div aria-hidden className="flex flex-1 flex-col gap-2 pt-1.5">
      {Array.from({ length: 6 }, (_, index) => (
        <span key={index} className="h-9 animate-pulse rounded-sm bg-white/6" />
      ))}
    </div>
  )
}

export { AppSidebar }
