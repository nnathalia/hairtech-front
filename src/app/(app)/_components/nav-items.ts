import {
  Award,
  Briefcase,
  CalendarClock,
  CalendarDays,
  ChartColumn,
  Contact,
  Lock,
  Scissors,
  ShieldCheck,
  Tag,
  Users,
  type LucideIcon,
} from "lucide-react"

import type { UserRole } from "@/features/auth"

export type NavItem = {
  href: string
  label: string
  icon: LucideIcon
  /** Perfis que veem o item (tela 07 · Matriz de permissões). */
  roles: UserRole[]
  /**
   * Pré-carrega também o conteúdo que depende da URL (`searchParams`), não só
   * o App Shell. Custa uma chamada ao servidor por link: use só em telas que
   * leem a URL e têm os dados em cache, como a Agenda.
   */
  prefetchContent?: boolean
}

export type NavGroup = { label: string; items: NavItem[] }

const ALL: UserRole[] = ["ADMIN", "RECEPTIONIST", "PROFESSIONAL"]
const ADMIN: UserRole[] = ["ADMIN"]
const STAFF: UserRole[] = ["ADMIN", "RECEPTIONIST"]

/**
 * Menu lateral. Esconder um item é só conveniência: a permissão de verdade
 * é verificada pela API a cada requisição.
 */
export const NAV_GROUPS: NavGroup[] = [
  {
    label: "Principal",
    items: [
      { href: "/", label: "Agenda", icon: CalendarDays, roles: ALL, prefetchContent: true },
      { href: "/minha-jornada", label: "Minha Jornada", icon: Briefcase, roles: ["PROFESSIONAL"] },
    ],
  },
  {
    label: "Cadastros",
    items: [
      { href: "/clientes", label: "Clientes", icon: Users, roles: ALL },
      { href: "/servicos", label: "Serviços", icon: Scissors, roles: ADMIN },
      { href: "/categorias", label: "Categorias", icon: Tag, roles: ADMIN },
      { href: "/usuarios", label: "Usuários", icon: Contact, roles: ADMIN },
      { href: "/especialidades", label: "Especialidades", icon: Award, roles: ADMIN },
      // Só consulta (RF17): a Recepcionista vê a jornada para escolher o profissional do agendamento.
      { href: "/jornada", label: "Jornada de trabalho", icon: CalendarClock, roles: STAFF },
    ],
  },
  {
    label: "Acessos",
    items: [
      { href: "/controle-de-acesso", label: "Controle de acesso", icon: Lock, roles: ADMIN },
      { href: "/auditoria", label: "Auditoria", icon: ShieldCheck, roles: ADMIN },
    ],
  },
  {
    label: "Relatórios",
    items: [{ href: "/faturamento", label: "Faturamento", icon: ChartColumn, roles: ADMIN }],
  },
]

/** Grupos visíveis para o perfil, sem grupos vazios. */
export function navGroupsFor(role: UserRole): NavGroup[] {
  return NAV_GROUPS.map((group) => ({
    ...group,
    items: group.items.filter((item) => item.roles.includes(role)),
  })).filter((group) => group.items.length > 0)
}
