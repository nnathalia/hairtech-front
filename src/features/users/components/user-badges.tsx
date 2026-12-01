import { Headset, ShieldCheck, User as UserIcon, type LucideIcon } from "lucide-react"

import type { UserRole } from "@/features/auth"
// Import direto: este arquivo roda no navegador e o index da auth carrega módulos server-only.
import { getRoleLabel } from "@/features/auth/utils/role-label"
import { Badge } from "@/shared/components/ui/badge"
import { cn } from "@/shared/utils/cn"

import type { UserSpecialty } from "../types/user"

const ROLE_STYLES: Record<UserRole, { icon: LucideIcon; className: string }> = {
  ADMIN: { icon: ShieldCheck, className: "bg-st-done-bg text-st-done" },
  RECEPTIONIST: { icon: Headset, className: "bg-st-done-bg text-green" },
  PROFESSIONAL: { icon: UserIcon, className: "bg-st-neutral-bg text-st-neutral" },
}

/** Perfil de acesso do usuário, com ícone. */
function UserRoleBadge({ role }: { role: UserRole }) {
  const { icon: Icon, className } = ROLE_STYLES[role]
  return (
    <Badge className={cn("h-5.5 px-2.25", className)}>
      <Icon aria-hidden />
      {getRoleLabel(role)}
    </Badge>
  )
}

/** Ativo / Inativo. */
function UserStatusBadge({ active }: { active: boolean }) {
  return active ? (
    <Badge dot className="bg-green-tint px-2.25 text-green">
      Ativo
    </Badge>
  ) : (
    <Badge dot tone="danger" className="px-2.25">
      Inativo
    </Badge>
  )
}

const MAX_VISIBLE_SPECIALTIES = 2

const chipClassName =
  "inline-flex h-5 items-center rounded-full px-2.25 text-[10.5px] font-semibold whitespace-nowrap"

/**
 * Especialidades do profissional (até 2 + "+N"). Para os outros perfis,
 * `specialties` é `null` e aparece "Não se aplica".
 */
function SpecialtyChips({ specialties }: { specialties: UserSpecialty[] | null }) {
  if (!specialties) {
    return <span className={cn(chipClassName, "text-subtle-2")}>Não se aplica</span>
  }
  if (specialties.length === 0) {
    return <span className={cn(chipClassName, "text-subtle-2")}>Nenhuma</span>
  }

  const visible = specialties.slice(0, MAX_VISIBLE_SPECIALTIES)
  const hidden = specialties.slice(MAX_VISIBLE_SPECIALTIES)

  return (
    <ul className="flex flex-wrap gap-x-1.25 gap-y-0.5">
      {visible.map((specialty) => (
        <li key={specialty.id} className={cn(chipClassName, "bg-st-neutral-bg text-st-neutral")}>
          {specialty.name}
        </li>
      ))}
      {hidden.length > 0 && (
        <li
          title={hidden.map((specialty) => specialty.name).join(", ")}
          className={cn(chipClassName, "bg-st-neutral-bg text-st-neutral")}
        >
          +{hidden.length}
        </li>
      )}
    </ul>
  )
}

export { SpecialtyChips, UserRoleBadge, UserStatusBadge }
