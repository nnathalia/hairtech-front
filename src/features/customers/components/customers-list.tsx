"use client"

import * as React from "react"
import Link from "next/link"
import { Pencil, Phone, Search, SlidersHorizontal, Trash2 } from "lucide-react"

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
import { STICKY_HEADER_CLASS, TABLE_SCROLL_AREA_CLASS } from "@/shared/utils/scroll-area"

import { deleteCustomerAction } from "../actions/customer-actions"
import type { Customer, CustomerSort } from "../types/customer"
import { searchCustomers, sortCustomers } from "../utils/filter-customers"
import { customerSinceYear, formatDate, pluralize } from "../utils/format"
import { formatPhone } from "../utils/phone"
import { useCustomerDialog } from "./customer-dialog-context"
import { DeleteCustomerDialog } from "./delete-customer-dialog"

const SORT_OPTIONS: FilterOption<CustomerSort>[] = [
  { value: "lastVisit", label: "Última visita" },
  { value: "name", label: "Nome (A–Z)" },
  { value: "visits", label: "Mais visitas" },
  { value: "recent", label: "Cadastro mais recente" },
]

const iconButtonClassName =
  "inline-flex size-8 cursor-pointer items-center justify-center rounded-sm text-subtle transition-colors outline-none hover:bg-green-tint hover:text-green-d focus-visible:ring-3 focus-visible:ring-ring/25 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent disabled:hover:text-subtle [&_svg]:size-3.75"

const HEAD_CLASS = "h-auto pt-3.5 pb-2.75 text-[11px]"
const CELL_CLASS = "h-auto py-3.25"

type CustomersListProps = {
  customers: Customer[]
  /** Administrador e Recepcionista editam e excluem; o Profissional só consulta. */
  canManage: boolean
}

/** Tela 12 · Lista de clientes — RF09 (com edição e exclusão, RF08 / RF10). */
function CustomersList({ customers, canManage }: CustomersListProps) {
  const toast = useToast()
  const customerDialog = useCustomerDialog()
  const [search, setSearch] = React.useState("")
  const [sort, setSort] = React.useState<CustomerSort>("lastVisit")

  const [dialogOpen, setDialogOpen] = React.useState(false)
  const [target, setTarget] = React.useState<Customer | null>(null)
  const [blockedBy, setBlockedBy] = React.useState<{ appointments: number | null } | null>(null)
  const [pending, startTransition] = React.useTransition()

  const sorted = React.useMemo(() => sortCustomers(customers, sort), [customers, sort])
  const visible = searchCustomers(sorted, search)
  const columns = canManage ? 6 : 5

  function openDelete(customer: Customer) {
    setTarget(customer)
    setBlockedBy(null)
    setDialogOpen(true)
  }

  function confirmDelete(customer: Customer) {
    startTransition(async () => {
      const result = await deleteCustomerAction(customer.id)
      if (result.status === "blocked") {
        setBlockedBy({ appointments: result.appointments })
        return
      }
      if (result.status === "error") {
        toast.error({ title: "Não foi possível excluir", description: result.message })
        return
      }
      setDialogOpen(false)
      toast.success({ title: "Cliente excluído", description: `O cadastro de ${customer.name} foi apagado.` })
    })
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-3.5">
      <div className="flex shrink-0 flex-wrap items-center gap-2.5">
        <div className="w-70">
          <Input
            type="search"
            aria-label="Buscar cliente por nome ou telefone"
            placeholder="Buscar por nome ou telefone…"
            icon={<Search />}
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            className="h-10"
          />
        </div>
        <FilterMenu
          label="Ordenar"
          icon={<SlidersHorizontal />}
          value={sort}
          options={SORT_OPTIONS}
          onValueChange={setSort}
        />
        <p className="ml-auto text-[13px] text-subtle">
          <strong className="font-bold text-ink">{customers.length}</strong>{" "}
          {customers.length === 1 ? "cliente cadastrado" : "clientes cadastrados"}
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
              <TableHead className={HEAD_CLASS}>Cliente</TableHead>
              <TableHead className={cn(HEAD_CLASS, "w-45 px-0")}>Telefone / WhatsApp</TableHead>
              <TableHead className={cn(HEAD_CLASS, "w-20 px-0")}>Visitas</TableHead>
              <TableHead className={cn(HEAD_CLASS, "w-32 px-0")}>Última visita</TableHead>
              <TableHead className={cn(HEAD_CLASS, "w-[30%] px-0")}>Observações</TableHead>
              {canManage && <TableHead className={cn(HEAD_CLASS, "w-24 text-right")}>Ações</TableHead>}
            </TableRow>
          </TableHeader>
          <TableBody>
            {visible.map((customer) => (
              <TableRow key={customer.id} className="border-divider">
                <TableCell className={CELL_CLASS}>
                  <div className="flex min-w-0 items-center gap-2.75">
                    <Avatar name={customer.name} className="ring-0" />
                    <span className="flex min-w-0 flex-col">
                      <Link
                        href={`/clientes/${customer.id}`}
                        className="truncate text-[13.5px] font-semibold text-ink outline-none hover:text-green hover:underline focus-visible:underline"
                      >
                        {customer.name}
                      </Link>
                      {customer.createdAt && (
                        <span className="truncate text-[12px] text-subtle">{customerSinceYear(customer.createdAt)}</span>
                      )}
                    </span>
                  </div>
                </TableCell>
                <TableCell className={cn(CELL_CLASS, "px-0")}>
                  <span className="flex items-center gap-1.75 text-[13px]">
                    <Phone aria-hidden className="size-3.5 shrink-0 text-subtle" />
                    {formatPhone(customer.phone)}
                  </span>
                </TableCell>
                <TableCell className={cn(CELL_CLASS, "px-0 text-[13.5px] font-bold")}>
                  {customer.visits}
                </TableCell>
                <TableCell className={cn(CELL_CLASS, "px-0 text-[13px]")}>
                  {customer.lastVisit ? (
                    formatDate(customer.lastVisit)
                  ) : (
                    <span className="text-subtle-2">Sem visitas</span>
                  )}
                </TableCell>
                <TableCell className={cn(CELL_CLASS, "px-0 pr-4 whitespace-normal")}>
                  <p className="line-clamp-2 text-[12.5px] text-subtle">{customer.notes || "Sem observações"}</p>
                </TableCell>
                {canManage && (
                  <TableCell className={CELL_CLASS}>
                    <div className="flex justify-end gap-1">
                      <Tooltip content="Editar">
                        <button
                          type="button"
                          onClick={() => customerDialog.openEdit(customer)}
                          aria-label={`Editar ${customer.name}`}
                          className={iconButtonClassName}
                        >
                          <Pencil aria-hidden />
                        </button>
                      </Tooltip>
                      <Tooltip content="Excluir">
                        <button
                          type="button"
                          disabled={pending}
                          onClick={() => openDelete(customer)}
                          aria-label={`Excluir ${customer.name}`}
                          className={cn(iconButtonClassName, "hover:bg-st-cancel-bg hover:text-st-cancel")}
                        >
                          <Trash2 aria-hidden />
                        </button>
                      </Tooltip>
                    </div>
                  </TableCell>
                )}
              </TableRow>
            ))}
            {visible.length === 0 && (
              <TableRow className="hover:bg-transparent">
                <TableCell colSpan={columns} className="h-24 text-center ht-sub">
                  {customers.length === 0
                    ? "Nenhum cliente cadastrado ainda."
                    : "Nenhum cliente encontrado com essa busca."}
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      {search.trim() && visible.length > 0 && (
        <p className="shrink-0 text-xs text-subtle">
          {pluralize(visible.length, "cliente encontrado", "clientes encontrados")}
        </p>
      )}

      {canManage && (
        <DeleteCustomerDialog
          open={dialogOpen}
          customer={target}
          blockedBy={blockedBy}
          pending={pending}
          onConfirm={() => target && confirmDelete(target)}
          onClose={() => setDialogOpen(false)}
        />
      )}
    </div>
  )
}

export { CustomersList }
