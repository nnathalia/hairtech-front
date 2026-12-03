import { Check, Info, ShieldCheck, X } from "lucide-react"

import { getRoleLabel, type UserRole } from "@/features/auth"
import { cn } from "@/shared/utils/cn"

import { PERMISSIONS, ROLE_SUMMARIES, ROLES_IN_ORDER } from "../utils/permissions"
import { SCROLL_AREA_CLASS, STICKY_HEADER_CLASS } from "@/shared/utils/scroll-area"

type PermissionsMatrixProps = {
  /** Usuários ativos por perfil, para os cards ao lado da matriz. */
  counts: Record<UserRole, number>
}

const HEAD_CLASS = "py-2.5 text-[11px] font-semibold tracking-[0.06em] text-subtle uppercase"

/** Tela 07 · Matriz de permissões — RF07. */
function PermissionsMatrix({ counts }: PermissionsMatrixProps) {
  return (
    // No desktop ocupa a altura disponível e a matriz rola por dentro; empilhado, cresce com o conteúdo.
    <div className="flex flex-col gap-4.5 lg:min-h-0 lg:flex-1 lg:flex-row">
      <section
        aria-labelledby="permissions-matrix-title"
        className="flex w-full min-w-0 flex-col overflow-hidden rounded-lg border border-border bg-surface shadow-sm lg:min-h-0 lg:flex-1"
      >
        <h2 id="permissions-matrix-title" className="shrink-0 px-5 pt-4.5 pb-3 text-[15px] font-semibold text-ink">
          Matriz de permissões
        </h2>
        <div className={cn("flex-1", SCROLL_AREA_CLASS)}>
          <table className="w-full border-collapse text-left">
            <thead className={STICKY_HEADER_CLASS}>
              <tr>
                <th scope="col" className={cn(HEAD_CLASS, "pr-3 pl-5")}>
                  Funcionalidade
                </th>
                {ROLES_IN_ORDER.map((role) => (
                  <th key={role} scope="col" className={cn(HEAD_CLASS, "w-35 px-3 text-center")}>
                    {getRoleLabel(role)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {PERMISSIONS.map((permission) => (
                <tr key={permission.label} className="border-b border-divider last:border-0">
                  <th scope="row" className="py-2.25 pr-3 pl-5 text-[13.5px] font-medium text-ink">
                    {permission.label}
                  </th>
                  {ROLES_IN_ORDER.map((role) => (
                    <td key={role} className="px-3 py-2.25 text-center">
                      <PermissionMark allowed={permission.roles.includes(role)} />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="shrink-0 border-t border-divider px-5 py-3 text-xs text-subtle">
          {PERMISSIONS.length} permissões por perfil.
        </p>
      </section>

      <aside aria-label="Perfis de acesso" className="flex w-full shrink-0 flex-col gap-3 lg:w-78 lg:self-start">
        {ROLES_IN_ORDER.map((role) => (
          <RoleCard key={role} role={role} count={counts[role]} />
        ))}
        <p className="flex items-start gap-2.5 rounded-lg border border-green-border bg-green-tint px-3.5 py-3 text-xs leading-[1.45] text-green-d">
          <Info aria-hidden className="mt-px size-4 shrink-0" />
          As permissões são verificadas no back-end a cada requisição, não apenas ocultadas na interface.
        </p>
      </aside>
    </div>
  )
}

function PermissionMark({ allowed }: { allowed: boolean }) {
  const Icon = allowed ? Check : X
  return (
    <span
      className={cn(
        // relative: prende o texto sr-only (absolute) aqui, senão ele estica a página fora da área de rolagem.
        "relative inline-flex size-5 items-center justify-center rounded-[6px] [&_svg]:size-3.25",
        allowed ? "bg-green-tint text-green" : "bg-st-neutral-bg text-subtle-2"
      )}
    >
      <Icon aria-hidden strokeWidth={2.5} />
      <span className="sr-only">{allowed ? "Permitido" : "Não permitido"}</span>
    </span>
  )
}

function RoleCard({ role, count }: { role: UserRole; count: number }) {
  return (
    <article className="flex flex-col gap-3 rounded-lg border border-border bg-surface p-4.5 shadow-sm">
      <header className="flex items-center gap-3">
        <span aria-hidden className="flex size-9 shrink-0 items-center justify-center rounded-[9px] bg-gold-l text-st-done">
          <ShieldCheck className="size-4.5" />
        </span>
        <span className="flex flex-col gap-px">
          <h3 className="text-[15px] font-semibold text-ink">{getRoleLabel(role)}</h3>
          <span className="text-xs text-subtle">
            {count} {count === 1 ? "usuário ativo" : "usuários ativos"}
          </span>
        </span>
      </header>
      <p className="text-[12.5px] leading-normal text-subtle">{ROLE_SUMMARIES[role]}</p>
    </article>
  )
}

export { PermissionsMatrix }
