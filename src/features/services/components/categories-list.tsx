"use client"

import * as React from "react"
import { Info, Pencil, Search, Trash2 } from "lucide-react"

import { Input } from "@/shared/components/ui/input"
import { useToast } from "@/shared/components/ui/toast"
import { Tooltip } from "@/shared/components/ui/tooltip"
import { cn } from "@/shared/utils/cn"
import { SCROLL_AREA_CLASS } from "@/shared/utils/scroll-area"
import { pluralize } from "@/shared/utils/text"

import { deleteCategoryAction } from "../actions/category-actions"
import type { CategoryBlocker, CategoryRow } from "../types/service"
import { describeLinkedServices, NAMES_SHOWN } from "../utils/deletion"
import { searchCategories } from "../utils/filter-catalog"
import { CategoryIcon, deleteButtonClassName, iconButtonClassName } from "./catalog-icons"
import { useCategoryDialog } from "./category-dialog-context"
import { DeleteCategoryDialog } from "./delete-category-dialog"

/** Tela 17 · Categorias de serviço — RF14 (com edição e exclusão). */
function CategoriesList({ categories }: { categories: CategoryRow[] }) {
  const toast = useToast()
  const categoryDialog = useCategoryDialog()
  const [search, setSearch] = React.useState("")

  const [dialogOpen, setDialogOpen] = React.useState(false)
  const [target, setTarget] = React.useState<CategoryRow | null>(null)
  const [blocked, setBlocked] = React.useState<{ blocker: CategoryBlocker | null } | null>(null)
  const [pending, startTransition] = React.useTransition()

  const visible = searchCategories(categories, search)

  function openDelete(category: CategoryRow) {
    setTarget(category)
    // Com serviços vinculados a API certamente recusa: mostra a tela 17b de cara.
    setBlocked(
      category.services.length > 0
        ? {
            blocker: {
              count: category.services.length,
              names: category.services.slice(0, NAMES_SHOWN).map(({ name }) => name),
            },
          }
        : null
    )
    setDialogOpen(true)
  }

  function confirmDelete(category: CategoryRow) {
    startTransition(async () => {
      const result = await deleteCategoryAction(category.id)
      if (result.status === "blocked") {
        setBlocked({ blocker: result.blocker })
        return
      }
      if (result.status === "error") {
        toast.error({ title: "Não foi possível excluir", description: result.message })
        return
      }
      setDialogOpen(false)
      toast.success({ title: "Categoria excluída", description: `${category.name} foi removida do catálogo.` })
    })
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-3.5">
      <div className="flex shrink-0 flex-wrap items-center gap-2.5">
        <div className="w-70">
          <Input
            type="search"
            aria-label="Buscar categoria"
            placeholder="Buscar categoria…"
            icon={<Search />}
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            className="h-10"
          />
        </div>
        <p className="ml-auto text-[13px] text-subtle">
          <strong className="font-bold text-ink">{categories.length}</strong>{" "}
          {categories.length === 1 ? "categoria cadastrada" : "categorias cadastradas"}
        </p>
      </div>

      {/* A grade rola por dentro; a página fica na altura da janela. */}
      <div className={cn("-m-1 flex flex-col gap-3.5 p-1", SCROLL_AREA_CLASS)}>
        {visible.length > 0 ? (
          <ul aria-label="Categorias" className="grid grid-cols-1 gap-3.5 lg:grid-cols-2">
            {visible.map((category) => {
              const linked = category.services.length
              return (
                <li
                  key={category.id}
                  className="flex items-start gap-3.5 rounded-lg border border-l-3 border-border border-l-green bg-surface py-4.5 pr-4 pl-4.5 shadow-sm"
                >
                  <CategoryIcon className="size-9 rounded-[9px] [&_svg]:size-4.25" />
                  <div className="flex min-w-0 flex-1 flex-col gap-1">
                    <h2 className="truncate font-heading text-[15px] font-bold text-ink">{category.name}</h2>
                    <p className="line-clamp-2 text-[12.5px] text-subtle">
                      {category.description || <span className="text-subtle-2">Sem descrição</span>}
                    </p>
                    <span className="mt-2 inline-flex h-5.5 w-fit items-center rounded-full bg-green-tint px-2.5 text-[11.5px] font-semibold text-green-d">
                      {linked > 0 ? describeLinkedServices(linked) : "Nenhum serviço vinculado"}
                    </span>
                  </div>
                  <div className="-mt-1 flex shrink-0 gap-0.5">
                    <Tooltip content="Editar">
                      <button
                        type="button"
                        onClick={() => categoryDialog.openEdit(category)}
                        aria-label={`Editar ${category.name}`}
                        className={iconButtonClassName}
                      >
                        <Pencil aria-hidden />
                      </button>
                    </Tooltip>
                    <Tooltip content={linked > 0 ? "Possui serviços vinculados" : "Excluir"}>
                      <button
                        type="button"
                        disabled={pending}
                        onClick={() => openDelete(category)}
                        aria-label={`Excluir ${category.name}`}
                        // Com serviços vinculados o lixo fica apagado, mas ainda abre a tela 17b explicando o motivo.
                        className={cn(deleteButtonClassName, linked > 0 && "text-subtle-2/70")}
                      >
                        <Trash2 aria-hidden />
                      </button>
                    </Tooltip>
                  </div>
                </li>
              )
            })}
          </ul>
        ) : (
          <p className="rounded-lg border border-border bg-surface px-4 py-8 text-center ht-sub shadow-sm">
            {categories.length === 0
              ? "Nenhuma categoria cadastrada ainda."
              : "Nenhuma categoria encontrada com essa busca."}
          </p>
        )}

        {search.trim() && visible.length > 0 && (
          <p className="text-xs text-subtle">
            {pluralize(visible.length, "categoria encontrada", "categorias encontradas")}
          </p>
        )}

        <p className="flex w-fit max-w-full items-start gap-2.5 rounded-lg bg-green-tint px-3.5 py-3 text-xs leading-[1.45] text-green-d">
          <Info aria-hidden className="mt-px size-4 shrink-0" />
          <span>
            Categorias com serviços vinculados não podem ser excluídas · reatribua ou exclua os serviços primeiro para
            manter a integridade dos dados.
          </span>
        </p>
      </div>

      <DeleteCategoryDialog
        open={dialogOpen}
        category={target}
        blocked={blocked}
        pending={pending}
        onConfirm={() => target && confirmDelete(target)}
        onClose={() => setDialogOpen(false)}
      />
    </div>
  )
}

export { CategoriesList }
