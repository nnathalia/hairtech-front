"use client"

import { CircleAlert, Info, LoaderCircle, Trash2 } from "lucide-react"

import {
  AlertDialog,
  AlertDialogClose,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogIcon,
  AlertDialogTitle,
} from "@/shared/components/ui/alert-dialog"
import { Button } from "@/shared/components/ui/button"

import type { CategoryBlocker, CategoryRow } from "../types/service"
import { categoryBlockerInstruction, describeLinkedServices } from "../utils/deletion"
import { CategoryIcon } from "./catalog-icons"

type DeleteCategoryDialogProps = {
  open: boolean
  /** Categoria em foco; mantida após fechar para a animação de saída. */
  category: CategoryRow | null
  /**
   * Preenchido quando há serviços vinculados (tela 17b): `blocker` traz quantos
   * e quais, ou `null` se a API não detalhar.
   */
  blocked: { blocker: CategoryBlocker | null } | null
  pending: boolean
  onConfirm: () => void
  onClose: () => void
}

/** Confirmação de exclusão e tela 17b (bloqueada por serviços vinculados) — RF14. */
function DeleteCategoryDialog({ open, category, blocked, pending, onConfirm, onClose }: DeleteCategoryDialogProps) {
  const count = blocked?.blocker?.count ?? category?.services.length ?? 0

  return (
    <AlertDialog
      open={open}
      onOpenChange={(open) => {
        if (!open && !pending) onClose()
      }}
    >
      <AlertDialogContent>
        {category && (
          <>
            <AlertDialogIcon tone={blocked ? "warning" : "danger"}>
              {blocked ? <CircleAlert /> : <Trash2 />}
            </AlertDialogIcon>

            <AlertDialogTitle>{blocked ? "Não é possível excluir" : "Excluir esta categoria?"}</AlertDialogTitle>

            <AlertDialogDescription>
              {blocked ? (
                <>
                  A categoria <strong className="font-semibold text-ink">{category.name}</strong> não pode ser
                  removida enquanto houver serviços vinculados a ela.
                </>
              ) : (
                "A categoria é apagada de vez e não pode ser recuperada. Só categorias sem serviços vinculados podem ser excluídas."
              )}
            </AlertDialogDescription>

            <div className="mt-4.5 flex w-full items-center gap-3 rounded-lg border border-border bg-canvas px-3.75 py-3.25 text-left">
              <CategoryIcon />
              <span className="flex min-w-0 flex-col gap-px">
                <span className="truncate text-[13.5px] font-semibold text-ink">{category.name}</span>
                <span className="text-[12.5px] text-subtle">
                  {count > 0 ? describeLinkedServices(count) : "Nenhum serviço vinculado"}
                </span>
              </span>
            </div>

            {blocked && (
              <p className="mt-3 flex w-full items-start gap-2.5 rounded-lg border border-gold-l bg-st-pending-bg px-3.5 py-3 text-left text-xs leading-[1.45] text-st-done">
                <Info aria-hidden className="mt-px size-4 shrink-0" />
                <span>{categoryBlockerInstruction(blocked.blocker)}</span>
              </p>
            )}

            {blocked ? (
              <AlertDialogFooter className="grid-cols-1">
                <AlertDialogClose render={<Button variant="outline" />}>Entendi</AlertDialogClose>
              </AlertDialogFooter>
            ) : (
              <AlertDialogFooter>
                <AlertDialogClose disabled={pending} render={<Button variant="outline" />}>
                  Cancelar
                </AlertDialogClose>
                <Button onClick={onConfirm} disabled={pending} className="bg-st-cancel text-white hover:bg-st-cancel/90">
                  {pending && <LoaderCircle aria-hidden className="animate-spin" />}
                  Sim, excluir
                </Button>
              </AlertDialogFooter>
            )}
          </>
        )}
      </AlertDialogContent>
    </AlertDialog>
  )
}

export { DeleteCategoryDialog }
