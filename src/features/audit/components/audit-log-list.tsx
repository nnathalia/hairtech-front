"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { ChevronLeft, ChevronRight, FileText, Search, SlidersVertical, X } from "lucide-react"

import type { UserRole } from "@/features/auth/types/auth"
import { Avatar } from "@/shared/components/ui/avatar"
import { buttonVariants } from "@/shared/components/ui/button"
import { DateFilter } from "@/shared/components/ui/date-filter"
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
import { cn } from "@/shared/utils/cn"
import { STICKY_HEADER_CLASS, TABLE_SCROLL_AREA_CLASS } from "@/shared/utils/scroll-area"

import type { AuditFilters, AuditLog, AuditLogPage, AuditUserOption } from "../types/audit-log"
import { auditHref } from "../utils/audit-filters"
import { actionLabel, AUDIT_ACTIONS, AUDIT_MODULES, ModuleIcon } from "../utils/catalog"
import { authorName, authorRole, formatCount, formatDateTime } from "../utils/format"
import { searchLogs } from "../utils/search-logs"
import { AuditEventSheet } from "./audit-event-sheet"

const MODULE_OPTIONS: FilterOption<string>[] = [
  { value: "ALL", label: "Todos" },
  ...AUDIT_MODULES.map((module) => ({ value: module, label: module })),
]

const ACTION_OPTIONS: FilterOption<string>[] = [
  { value: "ALL", label: "Todas" },
  ...AUDIT_ACTIONS.map((action) => ({ value: action, label: actionLabel(action) })),
]

const ROLE_OPTIONS: FilterOption<UserRole | "ALL">[] = [
  { value: "ALL", label: "Todos" },
  { value: "ADMIN", label: "Administrador" },
  { value: "RECEPTIONIST", label: "Recepcionista" },
  { value: "PROFESSIONAL", label: "Profissional" },
]

/** Início do período no "histórico deste registro": antes de qualquer registro da auditoria. */
const HISTORY_START = "2020-01-01"

const HEAD_CLASS = "h-auto pt-3.5 pb-2.75 text-[11px]"
const CELL_CLASS = "h-auto py-3"

type AuditLogListProps = {
  /** Registros da página atual, já filtrados pela API. */
  logs: AuditLog[]
  meta: AuditLogPage["meta"]
  filters: AuditFilters
  /** Hoje (AAAA-MM-DD), para o período padrão e o limite das datas. */
  today: string
  users: AuditUserOption[]
}

/** Tela 31 · Auditoria — RF30. */
function AuditLogList({ logs, meta, filters, today, users }: AuditLogListProps) {
  const router = useRouter()
  const [navigating, startTransition] = React.useTransition()
  const [search, setSearch] = React.useState("")
  const [selected, setSelected] = React.useState<AuditLog | null>(null)

  const userOptions = React.useMemo<FilterOption<string>[]>(() => {
    const options = [{ value: "ALL", label: "Todos" }, ...users.map(({ id, name }) => ({ value: id, label: name }))]
    // Filtro vindo de um link com um usuário que não está mais na lista (ex.: excluído).
    if (filters.userId !== "ALL" && !users.some((user) => user.id === filters.userId)) {
      options.push({ value: filters.userId, label: "Usuário excluído" })
    }
    return options
  }, [users, filters.userId])

  const visible = searchLogs(logs, search)
  // Nome do registro filtrado: o mais recente que a própria auditoria conhece.
  const targetName =
    filters.targetId === "ALL"
      ? null
      : (logs.find((log) => log.target?.id === filters.targetId && log.target.name)?.target?.name ?? null)
  const firstIndex = (meta.page - 1) * meta.limit + 1
  const lastIndex = firstIndex + logs.length - 1

  function applyFilter(changes: Partial<AuditFilters>) {
    startTransition(() => router.push(auditHref(filters, today, changes), { scroll: false }))
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-4">
      <div className="flex shrink-0 flex-col gap-3">
        <Input
          type="search"
          aria-label="Buscar por usuário, módulo ou descrição"
          placeholder="Buscar por usuário, módulo ou descrição…"
          icon={<Search />}
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          className="h-10 pr-60"
          trailing={
            <span aria-live="polite" className="pointer-events-none text-[13px] whitespace-nowrap">
              <strong className="font-bold text-ink">{formatCount(meta.total)}</strong>{" "}
              {meta.total === 1 ? "registro no período" : "registros no período"}
            </span>
          }
        />

        <div className="flex flex-wrap items-center gap-2.5">
          <FilterMenu
            label="Módulo"
            searchPlaceholder="Buscar módulo…"
            icon={<SlidersVertical />}
            value={filters.module}
            options={
              MODULE_OPTIONS.some((option) => option.value === filters.module)
                ? MODULE_OPTIONS
                : [...MODULE_OPTIONS, { value: filters.module, label: filters.module }]
            }
            onValueChange={(module) => applyFilter({ module })}
            className="h-9"
          />
          <FilterMenu
            label="Usuário"
            searchPlaceholder="Buscar usuário…"
            icon={<SlidersVertical />}
            value={filters.userId}
            options={userOptions}
            onValueChange={(userId) => applyFilter({ userId })}
            className="h-9"
          />
          <FilterMenu
            label="Perfil"
            icon={<SlidersVertical />}
            value={filters.role}
            options={ROLE_OPTIONS}
            onValueChange={(role) => applyFilter({ role })}
            className="h-9"
          />
          <FilterMenu
            label="Ação"
            searchPlaceholder="Buscar ação…"
            icon={<SlidersVertical />}
            value={filters.action}
            options={
              ACTION_OPTIONS.some((option) => option.value === filters.action)
                ? ACTION_OPTIONS
                : [...ACTION_OPTIONS, { value: filters.action, label: actionLabel(filters.action) }]
            }
            onValueChange={(action) => applyFilter({ action })}
            className="h-9"
          />
          <DateFilter
            label="Início"
            icon={<SlidersVertical />}
            value={filters.dateFrom}
            max={filters.dateTo}
            onValueChange={(dateFrom) => applyFilter({ dateFrom })}
            className="h-9"
          />
          <DateFilter
            label="Fim"
            icon={<SlidersVertical />}
            value={filters.dateTo}
            min={filters.dateFrom}
            max={today}
            onValueChange={(dateTo) => applyFilter({ dateTo })}
            className="h-9"
          />
          {filters.targetId !== "ALL" && (
            <button
              type="button"
              onClick={() => applyFilter({ targetId: "ALL" })}
              aria-label={`Remover filtro do registro ${targetName ?? ""}`.trim()}
              className="inline-flex h-9 max-w-72 shrink-0 cursor-pointer items-center gap-1.75 rounded-full border border-green-border bg-green-tint px-3.25 text-[13px] font-medium whitespace-nowrap text-green-d transition-colors outline-none hover:border-green focus-visible:ring-3 focus-visible:ring-ring/25"
            >
              <FileText aria-hidden className="size-3.75 shrink-0" />
              <span className="truncate">Registro: {targetName ?? "selecionado"}</span>
              <X aria-hidden className="size-3.5 shrink-0" />
            </button>
          )}
        </div>
      </div>

      {/* A tabela rola por dentro (no container do Table), com o cabeçalho fixo. */}
      <div
        aria-busy={navigating}
        className={cn(
          "flex min-h-0 flex-col overflow-hidden rounded-lg border border-border bg-surface shadow-sm transition-opacity",
          navigating && "opacity-60",
          TABLE_SCROLL_AREA_CLASS
        )}
      >
        <Table className="table-fixed">
          <TableHeader className={STICKY_HEADER_CLASS}>
            <TableRow>
              <TableHead className={cn(HEAD_CLASS, "w-75")}>Usuário</TableHead>
              <TableHead className={cn(HEAD_CLASS, "w-37.5 px-0")}>Módulo</TableHead>
              <TableHead className={cn(HEAD_CLASS, "w-42.5 px-0")}>Ação</TableHead>
              <TableHead className={cn(HEAD_CLASS, "px-0")}>Descrição</TableHead>
              <TableHead className={cn(HEAD_CLASS, "w-39")}>Data / Hora</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {visible.map((log) => {
              const name = authorName(log.user)
              return (
                <TableRow
                  key={log.id}
                  onClick={() => setSelected(log)}
                  className="cursor-pointer border-divider"
                >
                  <TableCell className={CELL_CLASS}>
                    {/* O botão dá acesso pelo teclado; o clique vale para a linha toda. */}
                    <button
                      type="button"
                      onClick={(event) => {
                        event.stopPropagation()
                        setSelected(log)
                      }}
                      aria-label={`Ver detalhes: ${actionLabel(log.action)} em ${log.module} por ${name}`}
                      className="flex w-full min-w-0 cursor-pointer items-center gap-2.75 rounded-sm text-left outline-none focus-visible:ring-3 focus-visible:ring-ring/25"
                    >
                      <Avatar name={name} className="ring-0" />
                      <span className="flex min-w-0 flex-col gap-0.5">
                        <span className="truncate text-[13.5px] font-semibold text-ink">{name}</span>
                        <span className="truncate text-[12.5px] text-subtle">{authorRole(log.user)}</span>
                      </span>
                    </button>
                  </TableCell>
                  <TableCell className={cn(CELL_CLASS, "px-0")}>
                    <span className="flex min-w-0 items-center gap-1.75 text-[13px] text-ink">
                      <ModuleIcon module={log.module} aria-hidden className="size-3.5 shrink-0 text-subtle" />
                      <span className="truncate">{log.module}</span>
                    </span>
                  </TableCell>
                  <TableCell className={cn(CELL_CLASS, "truncate px-0 pr-3 text-[13px] text-ink")}>
                    {actionLabel(log.action)}
                  </TableCell>
                  <TableCell className={cn(CELL_CLASS, "truncate px-0 pr-5 text-[13px] text-subtle")}>
                    {log.description}
                  </TableCell>
                  <TableCell className={cn(CELL_CLASS, "text-[12.5px] text-subtle")}>
                    <time dateTime={log.createdAt}>{formatDateTime(log.createdAt)}</time>
                  </TableCell>
                </TableRow>
              )
            })}
            {visible.length === 0 && (
              <TableRow className="hover:bg-transparent">
                <TableCell colSpan={5} className="h-24 text-center ht-sub">
                  {logs.length === 0
                    ? "Nenhuma operação registrada com esses filtros no período."
                    : "Nenhum registro desta página corresponde à busca."}
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      {meta.totalPages > 1 && (
        <nav aria-label="Paginação da auditoria" className="flex shrink-0 items-center gap-2.5">
          <p className="text-[13px] text-subtle">
            {formatCount(firstIndex)}–{formatCount(lastIndex)} de {formatCount(meta.total)}
            {search && " · a busca vale para esta página"}
          </p>
          <div className="ml-auto flex items-center gap-2">
            <PageLink
              href={auditHref(filters, today, { page: meta.page - 1 })}
              disabled={meta.page <= 1}
              label="Página anterior"
            >
              <ChevronLeft aria-hidden />
            </PageLink>
            <span className="text-[13px] text-ink">
              Página {meta.page} de {meta.totalPages}
            </span>
            <PageLink
              href={auditHref(filters, today, { page: meta.page + 1 })}
              disabled={meta.page >= meta.totalPages}
              label="Próxima página"
            >
              <ChevronRight aria-hidden />
            </PageLink>
          </div>
        </nav>
      )}

      <AuditEventSheet
        log={selected}
        onClose={() => setSelected(null)}
        historyHref={
          // O histórico de um registro vale para qualquer data: o período vai do 1º registro possível até hoje.
          (targetId) => auditHref(filters, today, { targetId, module: "ALL", userId: "ALL", role: "ALL", action: "ALL", dateFrom: HISTORY_START, dateTo: today })
        }
      />
    </div>
  )
}

function PageLink({
  href,
  disabled,
  label,
  children,
}: {
  href: string
  disabled: boolean
  label: string
  children: React.ReactNode
}) {
  const className = buttonVariants({ variant: "outline", size: "icon-sm" })
  if (disabled) {
    return (
      <span aria-disabled className={cn(className, "pointer-events-none opacity-45")} aria-label={label}>
        {children}
      </span>
    )
  }
  return (
    <Link href={href} scroll={false} aria-label={label} className={className}>
      {children}
    </Link>
  )
}

export { AuditLogList }
