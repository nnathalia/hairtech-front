"use client"

import * as React from "react"
import { Pencil, Search, Trash2 } from "lucide-react"

import { Avatar } from "@/shared/components/ui/avatar"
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

import { deleteSpecialtyAction } from "../actions/specialty-actions"
import type { DeletionBlocker, SpecialtyRow } from "../types/specialty"
import { pluralize, searchSpecialties } from "../utils/search-specialties"
import { DeleteSpecialtyDialog } from "./delete-specialty-dialog"
import { useSpecialtyDialog } from "./specialty-dialog-context"
import { SpecialtyIcon } from "./specialty-icon"

/** Quantos avatares empilhar na coluna Profissionais. */
const AVATARS_SHOWN = 3

/** Quantos nomes citar na tela 10b, como a API faz. */
const NAMES_SHOWN = 5

const iconButtonClassName =
  "inline-flex size-8 cursor-pointer items-center justify-center rounded-sm text-subtle transition-colors outline-none hover:bg-green-tint hover:text-green-d focus-visible:ring-3 focus-visible:ring-ring/25 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent disabled:hover:text-subtle [&_svg]:size-3.75"

const HEAD_CLASS = "h-auto pt-3.5 pb-2.75 text-[11px]"
const CELL_CLASS = "h-auto py-3.25"

/** Tela 10 · Lista de especialidades — RF12 (com edição e exclusão). */
function SpecialtiesList({ specialties }: { specialties: SpecialtyRow[] }) {
  const toast = useToast()
  const specialtyDialog = useSpecialtyDialog()
  const [search, setSearch] = React.useState("")

  const [dialogOpen, setDialogOpen] = React.useState(false)
  const [target, setTarget] = React.useState<SpecialtyRow | null>(null)
  const [blockers, setBlockers] = React.useState<DeletionBlocker[] | null>(null)
  const [pending, startTransition] = React.useTransition()

  const visible = searchSpecialties(specialties, search)

  function openDelete(specialty: SpecialtyRow) {
    setTarget(specialty)
    // Com profissionais vinculados a API certamente recusa: mostra a tela 10b de cara.
    // Os serviços vinculados só a API conhece; nesse caso a tela 10b vem da resposta dela.
    setBlockers(professionalBlockers(specialty))
    setDialogOpen(true)
  }

  function confirmDelete(specialty: SpecialtyRow) {
    startTransition(async () => {
      const result = await deleteSpecialtyAction(specialty.id)
      if (result.status === "blocked") {
        setBlockers(result.blockers)
        return
      }
      if (result.status === "error") {
        toast.error({ title: "Não foi possível excluir", description: result.message })
        return
      }
      setDialogOpen(false)
      toast.success({ title: "Especialidade excluída", description: `${specialty.name} foi removida do cadastro.` })
    })
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-3.5">
      <div className="flex shrink-0 flex-wrap items-center gap-2.5">
        <div className="w-70">
          <Input
            type="search"
            aria-label="Buscar especialidade"
            placeholder="Buscar especialidade…"
            icon={<Search />}
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            className="h-10"
          />
        </div>
        <p className="ml-auto text-[13px] text-subtle">
          <strong className="font-bold text-ink">{specialties.length}</strong>{" "}
          {specialties.length === 1 ? "especialidade cadastrada" : "especialidades cadastradas"}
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
              <TableHead className={HEAD_CLASS}>Especialidade</TableHead>
              <TableHead className={cn(HEAD_CLASS, "w-[34%] px-0")}>Descrição</TableHead>
              <TableHead className={cn(HEAD_CLASS, "w-56 px-0")}>Profissionais</TableHead>
              <TableHead className={cn(HEAD_CLASS, "w-24 text-right")}>Ações</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {visible.map((specialty) => (
              <TableRow key={specialty.id} className="border-divider">
                <TableCell className={CELL_CLASS}>
                  <div className="flex min-w-0 items-center gap-2.75">
                    <SpecialtyIcon />
                    <span className="truncate text-[13.5px] font-semibold text-ink">{specialty.name}</span>
                  </div>
                </TableCell>
                <TableCell className={cn(CELL_CLASS, "px-0 pr-4 whitespace-normal")}>
                  <p className="line-clamp-2 text-[12.5px] text-subtle">
                    {specialty.description || <span className="text-subtle-2">Sem descrição</span>}
                  </p>
                </TableCell>
                <TableCell className={cn(CELL_CLASS, "px-0")}>
                  <ProfessionalsCell professionals={specialty.professionals} />
                </TableCell>
                <TableCell className={CELL_CLASS}>
                  <div className="flex justify-end gap-1">
                    <Tooltip content="Editar">
                      <button
                        type="button"
                        onClick={() => specialtyDialog.openEdit(specialty)}
                        aria-label={`Editar ${specialty.name}`}
                        className={iconButtonClassName}
                      >
                        <Pencil aria-hidden />
                      </button>
                    </Tooltip>
                    <Tooltip content="Excluir">
                      <button
                        type="button"
                        disabled={pending}
                        onClick={() => openDelete(specialty)}
                        aria-label={`Excluir ${specialty.name}`}
                        className={cn(iconButtonClassName, "hover:bg-st-cancel-bg hover:text-st-cancel")}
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
                <TableCell colSpan={4} className="h-24 text-center ht-sub">
                  {specialties.length === 0
                    ? "Nenhuma especialidade cadastrada ainda."
                    : "Nenhuma especialidade encontrada com essa busca."}
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      {search.trim() && visible.length > 0 && (
        <p className="shrink-0 text-xs text-subtle">
          {pluralize(visible.length, "especialidade encontrada", "especialidades encontradas")}
        </p>
      )}

      <DeleteSpecialtyDialog
        open={dialogOpen}
        specialty={target}
        blockers={blockers}
        pending={pending}
        onConfirm={() => target && confirmDelete(target)}
        onClose={() => setDialogOpen(false)}
      />
    </div>
  )
}

/** Bloqueio conhecido sem consultar a API: os profissionais que têm a especialidade. */
function professionalBlockers({ professionals }: SpecialtyRow): DeletionBlocker[] | null {
  if (professionals.length === 0) return null
  return [
    {
      kind: "professionals",
      count: professionals.length,
      names: professionals.slice(0, NAMES_SHOWN).map(({ name }) => name),
    },
  ]
}

/** Avatares empilhados e o total, ou "Nenhum profissional". */
function ProfessionalsCell({ professionals }: { professionals: SpecialtyRow["professionals"] }) {
  if (professionals.length === 0) {
    return <span className="text-[12.5px] text-subtle-2">Nenhum profissional</span>
  }

  const names = professionals.map((professional) => professional.name).join(", ")
  return (
    <Tooltip content={names}>
      <span className="inline-flex items-center gap-2.5">
        <span aria-hidden className="flex -space-x-1.5">
          {professionals.slice(0, AVATARS_SHOWN).map((professional) => (
            <Avatar key={professional.id} name={professional.name} className="size-6 text-[9px]" />
          ))}
        </span>
        <span className="text-[12.5px] text-subtle">
          {pluralize(professionals.length, "profissional", "profissionais")}
          <span className="sr-only">: {names}</span>
        </span>
      </span>
    </Tooltip>
  )
}

export { SpecialtiesList }
