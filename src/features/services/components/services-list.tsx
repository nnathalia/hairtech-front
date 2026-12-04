"use client"

import * as React from "react"
import { Clock, Filter, Pencil, Search, Trash2 } from "lucide-react"

import { Badge } from "@/shared/components/ui/badge"
import { FilterMenu } from "@/shared/components/ui/filter-menu"
import { Input } from "@/shared/components/ui/input"
import type { SearchSelectOption } from "@/shared/components/ui/search-select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/shared/components/ui/table"
import { useToast } from "@/shared/components/ui/toast"
import { Tooltip } from "@/shared/components/ui/tooltip"
import { cn } from "@/shared/utils/cn"
import { STICKY_HEADER_CLASS, TABLE_SCROLL_AREA_CLASS } from "@/shared/utils/scroll-area"
import { pluralize } from "@/shared/utils/text"

import { deleteServiceAction } from "../actions/service-actions"
import type { Service } from "../types/service"
import { ALL_CATEGORIES, filterServices } from "../utils/filter-catalog"
import { formatDuration, formatPrice } from "../utils/format"
import { deleteButtonClassName, iconButtonClassName, ServiceIcon } from "./catalog-icons"
import { DeleteServiceDialog } from "./delete-service-dialog"
import { useServiceDialog } from "./service-dialog-context"
import { ServiceFormDialog } from "./service-form-dialog"

const HEAD_CLASS = "h-auto pt-3.5 pb-2.75 text-[11px]"
const CELL_CLASS = "h-auto py-3.25"

type ServicesListProps = {
  services: Service[]
  /** Opções do filtro e do modal (tela 16). */
  categories: SearchSelectOption[]
  specialties: SearchSelectOption[]
}

/** Tela 15 · Catálogo de serviços — RF15 (com edição e exclusão). */
function ServicesList({ services, categories, specialties }: ServicesListProps) {
  const toast = useToast()
  const serviceDialog = useServiceDialog()
  const [search, setSearch] = React.useState("")
  const [categoryId, setCategoryId] = React.useState(ALL_CATEGORIES)

  const [dialogOpen, setDialogOpen] = React.useState(false)
  const [target, setTarget] = React.useState<Service | null>(null)
  const [blocked, setBlocked] = React.useState<{ appointments: number | null } | null>(null)
  const [pending, startTransition] = React.useTransition()

  const categoryOptions = React.useMemo(
    () => [
      { value: ALL_CATEGORIES, label: "Todas" },
      ...categories.map((category) => ({ value: category.id, label: category.name })),
    ],
    [categories]
  )

  // Se a categoria escolhida sumir (ex.: excluída em outra aba), volta para "Todas".
  const activeCategory = categoryOptions.some((option) => option.value === categoryId) ? categoryId : ALL_CATEGORIES
  const visible = filterServices(services, search, activeCategory)
  const filtering = search.trim() !== "" || activeCategory !== ALL_CATEGORIES

  function openDelete(service: Service) {
    setTarget(service)
    // Os agendamentos só a API conhece: a tela 15b vem da resposta dela.
    setBlocked(null)
    setDialogOpen(true)
  }

  function confirmDelete(service: Service) {
    startTransition(async () => {
      const result = await deleteServiceAction(service.id)
      if (result.status === "blocked") {
        setBlocked({ appointments: result.appointments })
        return
      }
      if (result.status === "error") {
        toast.error({ title: "Não foi possível excluir", description: result.message })
        return
      }
      setDialogOpen(false)
      toast.success({ title: "Serviço excluído", description: `${service.name} foi removido do catálogo.` })
    })
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-3.5">
      <div className="flex shrink-0 flex-wrap items-center gap-2.5">
        <div className="w-70">
          <Input
            type="search"
            aria-label="Buscar serviço"
            placeholder="Buscar serviço…"
            icon={<Search />}
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            className="h-10"
          />
        </div>
        <FilterMenu
          label="Categoria"
          icon={<Filter />}
          value={activeCategory}
          options={categoryOptions}
          onValueChange={setCategoryId}
          searchPlaceholder="Buscar categoria…"
        />
        <p className="ml-auto text-[13px] text-subtle">
          <strong className="font-bold text-ink">{services.length}</strong>{" "}
          {services.length === 1 ? "serviço cadastrado" : "serviços cadastrados"}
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
              <TableHead className={HEAD_CLASS}>Serviço</TableHead>
              <TableHead className={cn(HEAD_CLASS, "w-[13%] px-0")}>Categoria</TableHead>
              <TableHead className={cn(HEAD_CLASS, "w-[20%] px-0")}>Especialidade</TableHead>
              <TableHead className={cn(HEAD_CLASS, "w-[10%] px-0")}>Duração</TableHead>
              <TableHead className={cn(HEAD_CLASS, "w-[12%] px-0")}>Preço</TableHead>
              <TableHead className={cn(HEAD_CLASS, "w-24")}>Ações</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {visible.map((service) => (
              <TableRow key={service.id} className="border-divider">
                <TableCell className={CELL_CLASS}>
                  <div className="flex min-w-0 items-center gap-2.75">
                    <ServiceIcon />
                    <span className="truncate text-[13.5px] font-semibold text-ink">{service.name}</span>
                    {!service.active && (
                      <Badge tone="neutral" className="h-5 px-2 text-[11px]">
                        Inativo
                      </Badge>
                    )}
                  </div>
                </TableCell>
                <TableCell className={cn(CELL_CLASS, "px-0 pr-3")}>
                  <Badge dot className="h-5.5 max-w-full bg-green-tint px-2.25 text-[11.5px] text-green-d">
                    <span className="truncate">{service.category.name}</span>
                  </Badge>
                </TableCell>
                <TableCell className={cn(CELL_CLASS, "px-0 pr-3")}>
                  <span className="block truncate text-[12.5px] text-subtle">{service.specialty.name}</span>
                </TableCell>
                <TableCell className={cn(CELL_CLASS, "px-0")}>
                  <span className="inline-flex items-center gap-1.5 text-[12.5px] text-ink">
                    <Clock aria-hidden className="size-3.5 text-subtle" />
                    {formatDuration(service.durationMinutes)}
                  </span>
                </TableCell>
                <TableCell className={cn(CELL_CLASS, "px-0")}>
                  <span className="text-[13px] font-semibold text-green tabular-nums">{formatPrice(service.price)}</span>
                </TableCell>
                <TableCell className={CELL_CLASS}>
                  <div className="flex gap-1">
                    <Tooltip content="Editar">
                      <button
                        type="button"
                        onClick={() => serviceDialog.openEdit(service)}
                        aria-label={`Editar ${service.name}`}
                        className={iconButtonClassName}
                      >
                        <Pencil aria-hidden />
                      </button>
                    </Tooltip>
                    <Tooltip content="Excluir">
                      <button
                        type="button"
                        disabled={pending}
                        onClick={() => openDelete(service)}
                        aria-label={`Excluir ${service.name}`}
                        className={deleteButtonClassName}
                      >
                        <Trash2 aria-hidden />
                      </button>
                    </Tooltip>
                  </div>
                </TableCell>
              </TableRow>
            ))}
            {visible.length === 0 && (
              <TableRow className="hover:bg-transparent">
                <TableCell colSpan={6} className="h-24 text-center ht-sub">
                  {services.length === 0
                    ? "Nenhum serviço cadastrado ainda."
                    : "Nenhum serviço encontrado com esses filtros."}
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      {filtering && visible.length > 0 && (
        <p className="shrink-0 text-xs text-subtle">
          {pluralize(visible.length, "serviço encontrado", "serviços encontrados")}
        </p>
      )}

      <ServiceFormDialog categories={categories} specialties={specialties} />

      <DeleteServiceDialog
        open={dialogOpen}
        service={target}
        blocked={blocked}
        pending={pending}
        onConfirm={() => target && confirmDelete(target)}
        onClose={() => setDialogOpen(false)}
      />
    </div>
  )
}

export { ServicesList }
