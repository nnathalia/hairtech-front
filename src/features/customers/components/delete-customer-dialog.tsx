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
import { Avatar } from "@/shared/components/ui/avatar"
import { Button } from "@/shared/components/ui/button"

import type { Customer } from "../types/customer"
import { createdYear, pluralize } from "../utils/format"

type DeleteCustomerDialogProps = {
  open: boolean
  /** Cliente em foco; mantido após fechar para a animação de saída. */
  customer: Customer | null
  /**
   * Preenchido quando a API recusou por agendamentos (tela 12b): o total
   * informado por ela, ou `null` se não informou.
   */
  blockedBy: { appointments: number | null } | null
  pending: boolean
  onConfirm: () => void
  onClose: () => void
}

/** Confirmação de exclusão e tela 12b (bloqueada por agendamentos) — RF10. */
function DeleteCustomerDialog({ open, customer, blockedBy, pending, onConfirm, onClose }: DeleteCustomerDialogProps) {
  const blocked = blockedBy !== null
  const since = customer && createdYear(customer.createdAt)

  return (
    <AlertDialog
      open={open}
      onOpenChange={(open) => {
        if (!open && !pending) onClose()
      }}
    >
      <AlertDialogContent>
        {customer && (
          <>
            <AlertDialogIcon tone={blocked ? "warning" : "danger"}>
              {blocked ? <CircleAlert /> : <Trash2 />}
            </AlertDialogIcon>

            <AlertDialogTitle>{blocked ? "Não é possível excluir" : "Excluir este cliente?"}</AlertDialogTitle>

            <AlertDialogDescription>
              {blocked
                ? `O cliente ${customer.name} não pode ser removido enquanto houver agendamentos vinculados a ele.`
                : "O cadastro é apagado de vez e não pode ser recuperado. Só clientes sem nenhum agendamento podem ser excluídos."}
            </AlertDialogDescription>

            <div className="mt-4.5 flex w-full items-center gap-3 rounded-lg border border-border bg-canvas px-3.75 py-3.25 text-left">
              <Avatar name={customer.name} className="ring-0" />
              <span className="flex min-w-0 flex-col gap-px">
                <span className="truncate text-[13.5px] font-semibold text-ink">{customer.name}</span>
                <span className="text-[12.5px] text-subtle">
                  {pluralize(customer.visits, "atendimento", "atendimentos")}
                  {since && ` · cliente desde ${since}`}
                </span>
              </span>
            </div>

            {blocked && (
              <p className="mt-3 flex w-full items-start gap-2.5 rounded-lg border border-gold-l bg-st-pending-bg px-3.5 py-3 text-left text-xs leading-[1.45] text-st-done">
                <Info aria-hidden className="mt-px size-4 shrink-0" />
                <span>
                  Somente clientes sem nenhum agendamento vinculado podem ser excluídos.
                  {blockedBy.appointments !== null &&
                    ` Este cliente possui ${pluralize(blockedBy.appointments, "agendamento registrado", "agendamentos registrados")}.`}
                </span>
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
                <Button
                  onClick={onConfirm}
                  disabled={pending}
                  className="bg-st-cancel text-white hover:bg-st-cancel/90"
                >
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

export { DeleteCustomerDialog }
