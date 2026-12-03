"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { CalendarClock, Lock, type LucideIcon } from "lucide-react"

import { cn } from "@/shared/utils/cn"

type SettingsTab = { href: string; label: string; icon: LucideIcon; adminOnly?: boolean }

/** Abas de Configurações: Meu Perfil (tela 28) e Turno padrão (tela 28b · RF18, só Administrador). */
const TABS: SettingsTab[] = [
  { href: "/configuracoes", label: "Meu Perfil", icon: Lock },
  { href: "/configuracoes/turno-padrao", label: "Turno padrão", icon: CalendarClock, adminOnly: true },
]

type SettingsTabsProps = {
  /** Mostra as abas exclusivas do Administrador. */
  isAdmin?: boolean
}

/** Abas sob o cabeçalho de Configurações; destaca a rota atual. */
function SettingsTabs({ isAdmin = false }: SettingsTabsProps) {
  const pathname = usePathname()
  const tabs = TABS.filter((tab) => isAdmin || !tab.adminOnly)

  return (
    <nav aria-label="Seções de configurações" className="shrink-0 border-b border-border">
      <ul className="flex gap-6.5 pt-2.5 pr-6.5 pl-7.5">
        {tabs.map(({ href, label, icon: Icon }) => {
          const active = pathname === href
          return (
            <li key={href}>
              <Link
                href={href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "-mb-px flex items-center gap-2 border-b-2 px-1 pb-2.5 text-[13.5px] font-semibold outline-none transition-colors focus-visible:ring-3 focus-visible:ring-ring/25",
                  active ? "border-green text-green" : "border-transparent text-subtle hover:text-ink"
                )}
              >
                <Icon aria-hidden className="size-4" />
                {label}
              </Link>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}

export { SettingsTabs }
