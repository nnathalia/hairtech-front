"use client"

import * as React from "react"
import { Funnel, Info, LoaderCircle, Mail, Pencil, Power, Search } from "lucide-react"

import type { UserRole } from "@/features/auth"
import { Avatar } from "@/shared/components/ui/avatar"
import { FilterMenu, type FilterOption } from "@/shared/components/ui/filter-menu"
import { Input } from "@/shared/components/ui/input"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/shared/components/ui/table"
import { useToast } from "@/shared/components/ui/toast"
import { Tooltip } from "@/shared/components/ui/tooltip"
import { cn } from "@/shared/utils/cn"

import { resendFirstAccessLinkAction, toggleUserActiveAction } from "../actions/user-actions"
import type {
  FutureAppointmentsSummary,
  RoleFilter,
  StatusFilter,
  User,
  UserSpecialty,
} from "../types/user"
import { countActive, filterUsers } from "../utils/filter-users"
import { STICKY_HEADER_CLASS, TABLE_SCROLL_AREA_CLASS } from "@/shared/utils/scroll-area"
import { InactivateUserDialog } from "./inactivate-user-dialog"
import { SpecialtyChips, UserRoleBadge, UserStatusBadge } from "./user-badges"
import { useUserDialog } from "./user-dialog-context"
import { UserFormDialog } from "./user-form-dialog"

const ROLE_OPTIONS: FilterOption<RoleFilter>[] = [
  { value: "ALL", label: "Todos" },
  { value: "ADMIN", label: "Administrador" },
  { value: "RECEPTIONIST", label: "Recepcionista" },
  { value: "PROFESSIONAL", label: "Profissional" },
]

const STATUS_OPTIONS: FilterOption<StatusFilter>[] = [
  { value: "ALL", label: "Todos" },
  { value: "ACTIVE", label: "Ativos" },
  { value: "INACTIVE", label: "Inativos" },
]

const ROLE_ORDER: Record<UserRole, number> = { ADMIN: 0, RECEPTIONIST: 1, PROFESSIONAL: 2 }

/** Administradores, depois recepcionistas e profissionais; cada grupo por nome. */
function sortUsers(users: User[]) {
  return [...users].sort(
    (a, b) => ROLE_ORDER[a.role] - ROLE_ORDER[b.role] || a.name.localeCompare(b.name, "pt-BR")
  )
}

const iconButtonClassName =
  "inline-flex size-8 cursor-pointer items-center justify-center rounded-sm text-subtle transition-colors outline-none hover:bg-green-tint hover:text-green-d focus-visible:ring-3 focus-visible:ring-ring/25 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent disabled:hover:text-subtle [&_svg]:size-3.75"

type UsersListProps = {
  users: User[]
  /** O próprio usuário não pode se inativar nem alterar o próprio perfil. */
  currentUserId: string
  /** Opções do cadastro de profissionais (telas 06 / 06b). */
  specialties: UserSpecialty[]
}

/** Tela 04 · Lista de usuários — RF05 / RF06. */
function UsersList({ users, currentUserId, specialties }: UsersListProps) {
  const toast = useToast()
  const userDialog = useUserDialog()
  const [search, setSearch] = React.useState("")
  const [role, setRole] = React.useState<RoleFilter>("ALL")
  const [status, setStatus] = React.useState<StatusFilter>("ALL")

  const [dialogOpen, setDialogOpen] = React.useState(false)
  const [target, setTarget] = React.useState<User | null>(null)
  const [blockedBy, setBlockedBy] = React.useState<FutureAppointmentsSummary | null>(null)
  const [pending, startTransition] = React.useTransition()

  const sorted = React.useMemo(() => sortUsers(users), [users])
  const visible = filterUsers(sorted, { search, role, status })
  const activeCount = countActive(users)

  function toggleActive(user: User, active: boolean) {
    startTransition(async () => {
      const result = await toggleUserActiveAction({
        userId: user.id,
        active,
        professionalId: user.professional?.id,
      })

      if (result.status === "blocked") {
        setBlockedBy(result.appointments)
        return
      }
      if (result.status === "error") {
        toast.error({ title: active ? "Não foi possível reativar" : "Não foi possível inativar", description: result.message })
        return
      }

      setDialogOpen(false)
      toast.success({
        title: active ? "Usuário reativado" : "Usuário inativado",
        description: active
          ? `${user.name} voltou a ter acesso ao sistema.`
          : `${user.name} não consegue mais acessar o sistema.`,
      })
    })
  }

  /** Usuário com reenvio em andamento (um por vez, como os demais botões da linha). */
  const [resendingId, setResendingId] = React.useState<string | null>(null)

  function resendLink(user: User) {
    setResendingId(user.id)
    startTransition(async () => {
      const result = await resendFirstAccessLinkAction(user.id)
      setResendingId(null)
      if (result.status === "error") {
        toast.error({ title: "Não foi possível reenviar o link", description: result.message })
        return
      }
      toast.success({
        title: "Link reenviado",
        description: `${user.name} vai receber por e-mail um novo link, válido por 24 horas. O anterior deixa de valer.`,
      })
    })
  }

  function handlePowerClick(user: User) {
    if (!user.active) {
      // Reativar não tem efeito colateral: dispensa confirmação.
      toggleActive(user, true)
      return
    }
    setTarget(user)
    setBlockedBy(null)
    setDialogOpen(true)
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-3.5">
      <div className="flex shrink-0 flex-wrap items-center gap-2.5">
        <div className="w-70">
          <Input
            type="search"
            aria-label="Buscar usuário"
            placeholder="Buscar usuário…"
            icon={<Search />}
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            className="h-10"
          />
        </div>
        <FilterMenu
          label="Perfil"
          icon={<Funnel />}
          value={role}
          options={ROLE_OPTIONS}
          onValueChange={setRole}
        />
        <FilterMenu
          label="Status"
          icon={<Power />}
          value={status}
          options={STATUS_OPTIONS}
          onValueChange={setStatus}
        />
        <p className="ml-auto text-[13px] text-subtle">
          <strong className="font-bold text-ink">{activeCount}</strong>{" "}
          {activeCount === 1 ? "ativo" : "ativos"} · {users.length} no total
        </p>
      </div>

      {/* A tabela rola por dentro (no container do Table), com o cabeçalho fixo. */}
      <div
        className={cn(
          "flex min-h-0 flex-col overflow-hidden rounded-lg border border-border bg-surface shadow-sm",
          TABLE_SCROLL_AREA_CLASS
        )}
      >
        <Table className="table-fixed">
          <TableHeader className={STICKY_HEADER_CLASS}>
            <TableRow>
              <TableHead className="h-auto pt-3.5 pb-2.75 text-[11px]">Usuário</TableHead>
              <TableHead className="h-auto w-52.5 pr-5 pl-0 pt-3.5 pb-2.75 text-[11px]">Especialidade</TableHead>
              <TableHead className="h-auto w-75 px-0 pt-3.5 pb-2.75 text-[11px]">E-mail</TableHead>
              <TableHead className="h-auto w-37.5 px-0 pt-3.5 pb-2.75 text-[11px]">Perfil</TableHead>
              <TableHead className="h-auto w-27.5 px-0 pt-3.5 pb-2.75 text-[11px]">Status</TableHead>
              <TableHead className="h-auto w-30 pt-3.5 pb-2.75 text-right text-[11px]">Ações</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {visible.map((user) => {
              const isSelf = user.id === currentUserId
              return (
                <TableRow key={user.id} className="border-divider">
                  <TableCell className="h-auto py-3.25">
                    <div className="flex min-w-0 items-center gap-2.75">
                      <Avatar name={user.name} className="ring-0" />
                      <span className="flex min-w-0 flex-col">
                        <span className="truncate text-[13.5px] font-semibold">{user.name}</span>
                        {user.firstAccessPending && (
                          <span className="truncate text-[11.5px] text-st-done">1º acesso pendente</span>
                        )}
                      </span>
                    </div>
                  </TableCell>
                  <TableCell className="h-auto pr-5 pl-0 py-3.25 whitespace-normal">
                    <SpecialtyChips specialties={user.professional?.specialties ?? null} />
                  </TableCell>
                  <TableCell className="h-auto px-0 py-3.25">
                    <span className="flex min-w-0 items-center gap-1.75 text-[12.5px]">
                      <Mail aria-hidden className="size-3.5 shrink-0 text-subtle" />
                      <span className="truncate">{user.email}</span>
                    </span>
                  </TableCell>
                  <TableCell className="h-auto px-0 py-3.25">
                    <UserRoleBadge role={user.role} />
                  </TableCell>
                  <TableCell className="h-auto px-0 py-3.25">
                    <UserStatusBadge active={user.active} />
                  </TableCell>
                  <TableCell className="h-auto py-3.25">
                    <div className="flex justify-end gap-1">
                      {/* A API só reenvia para usuários ativos com o primeiro acesso pendente. */}
                      {user.firstAccessPending && user.active && (
                        <Tooltip content="Reenviar link de primeiro acesso">
                          <button
                            type="button"
                            disabled={pending}
                            onClick={() => resendLink(user)}
                            aria-label={`Reenviar link de primeiro acesso para ${user.name}`}
                            className={iconButtonClassName}
                          >
                            {resendingId === user.id ? (
                              <LoaderCircle aria-hidden className="animate-spin" />
                            ) : (
                              <Mail aria-hidden />
                            )}
                          </button>
                        </Tooltip>
                      )}
                      <button
                        type="button"
                        onClick={() => userDialog.openEdit(user)}
                        aria-label={`Editar ${user.name}`}
                        title="Editar"
                        className={iconButtonClassName}
                      >
                        <Pencil aria-hidden />
                      </button>
                      <button
                        type="button"
                        disabled={isSelf || pending}
                        onClick={() => handlePowerClick(user)}
                        aria-label={`${user.active ? "Inativar" : "Reativar"} ${user.name}`}
                        title={
                          isSelf
                            ? "Você não pode inativar a sua própria conta"
                            : user.active
                              ? "Inativar"
                              : "Reativar"
                        }
                        className={cn(iconButtonClassName, !user.active && "text-green")}
                      >
                        <Power aria-hidden />
                      </button>
                    </div>
                  </TableCell>
                </TableRow>
              )
            })}
            {visible.length === 0 && (
              <TableRow className="hover:bg-transparent">
                <TableCell colSpan={6} className="h-24 text-center ht-sub">
                  Nenhum usuário encontrado com esses filtros.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      <p className="flex w-full max-w-155 shrink-0 items-center gap-2.5 rounded-lg bg-green-tint px-3.5 py-2.75 text-[12.5px] text-green-d">
        <Info aria-hidden className="size-4 shrink-0" />
        Inativar um profissional preserva o vínculo histórico dos atendimentos já realizados por ele.
      </p>

      <UserFormDialog
        open={userDialog.state.open}
        session={userDialog.state.session}
        onClose={userDialog.close}
        user={userDialog.state.user}
        currentUserId={currentUserId}
        specialties={specialties}
      />

      <InactivateUserDialog
        open={dialogOpen}
        user={target}
        blockedBy={blockedBy}
        pending={pending}
        onConfirm={() => target && toggleActive(target, false)}
        onClose={() => setDialogOpen(false)}
      />
    </div>
  )
}

export { UsersList }
