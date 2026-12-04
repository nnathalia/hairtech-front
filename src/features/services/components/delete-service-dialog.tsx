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

import type { Service } from "../types/service"
import { serviceBlockerInstruction } from "../utils/deletion"
import { formatDuration, formatPrice } from "../utils/format"
import { ServiceIcon } from "./catalog-icons"

type DeleteServiceDialogProps = {
  open: boolean
  /** Serviço em foco; mantido após fechar para a animação de saída. */
  service: Service | null
  /** Preenchido quando a API recusou por agendamentos (tela 15b); `null` sem a contagem. */
  blocked: { appointments: number | null } | null
  pending: boolean
  onConfirm: () => void
  onClose: () => void
}

/** Confirmação de exclusão e tela 15b (bloqueada por agendamentos) — RF15. */
function DeleteServiceDialog({ open, service, blocked, pending, onConfirm, onClose }: DeleteServiceDialogProps) {
  return (
    <AlertDialog
      open={open}
      onOpenChange={(open) => {
        if (!open && !pending) onClose()
      }}
    >
      <AlertDialogContent>
        {service && (
          <>
            <AlertDialogIcon tone={blocked ? "warning" : "danger"}>
              {blocked ? <CircleAlert /> : <Trash2 />}
            </AlertDialogIcon>

            <AlertDialogTitle>{blocked ? "Não é possível excluir" : "Excluir este serviço?"}</AlertDialogTitle>

            <AlertDialogDescription>
              {blocked
                ? `O serviço ${service.name} não pode ser removido enquanto houver agendamentos vinculados a ele.`
                : "O serviço é apagado de vez e não pode ser recuperado. Só serviços sem agendamentos vinculados podem ser excluídos."}
            </AlertDialogDescription>

            <div className="mt-4.5 flex w-full items-center gap-3 rounded-lg border border-border bg-canvas px-3.75 py-3.25 text-left">
              <ServiceIcon />
              <span className="flex min-w-0 flex-col gap-px">
                <span className="truncate text-[13.5px] font-semibold text-ink">{service.name}</span>
                <span className="text-[12.5px] text-subtle">
                  {formatDuration(service.durationMinutes)} · {formatPrice(service.price)}
                </span>
              </span>
            </div>

            {blocked && (
              <p className="mt-3 flex w-full items-start gap-2.5 rounded-lg border border-gold-l bg-st-pending-bg px-3.5 py-3 text-left text-xs leading-[1.45] text-st-done">
                <Info aria-hidden className="mt-px size-4 shrink-0" />
                <span>{serviceBlockerInstruction(service.name, blocked.appointments)}</span>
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

export { DeleteServiceDialog }
