"use client"

import { Ban, CircleAlert, LoaderCircle } from "lucide-react"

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

import type { Appointment } from "../types/appointment"
import { formatShortDate } from "../utils/agenda-date"

type CancelAppointmentDialogProps = {
  open: boolean
  /** Agendamento em foco; mantido após fechar para a animação de saída. */
  appointment: Appointment | null
  pending: boolean
  onConfirm: () => void
  onClose: () => void
}

/** Tela 21 · Confirmar cancelamento — RF22. */
function CancelAppointmentDialog({ open, appointment, pending, onConfirm, onClose }: CancelAppointmentDialogProps) {
  return (
    <AlertDialog
      open={open}
      onOpenChange={(next) => {
        if (!next && !pending) onClose()
      }}
    >
      <AlertDialogContent>
        {appointment && (
          <>
            <AlertDialogIcon tone="danger">
              <CircleAlert />
            </AlertDialogIcon>
            <AlertDialogTitle>Cancelar este agendamento?</AlertDialogTitle>
            <AlertDialogDescription>
              Esta ação não pode ser desfeita. O horário voltará a ficar{" "}
              <strong className="font-semibold text-ink">disponível</strong> na agenda.
            </AlertDialogDescription>

            <div className="mt-4.5 flex w-full items-center gap-3 rounded-lg border border-border bg-canvas px-3.75 py-3.25 text-left">
              <Avatar name={appointment.customer.name} className="size-8.5 text-[11px] ring-0" />
              <span className="flex min-w-0 flex-col gap-px">
                <span className="truncate text-[13.5px] font-semibold text-ink">
                  {appointment.service.name} · {appointment.customer.name}
                </span>
                <span className="truncate text-xs text-subtle">
                  {formatShortDate(appointment.date, { withYear: false })} · {appointment.startTime} -{" "}
                  {appointment.endTime} · {appointment.professional.name}
                </span>
              </span>
            </div>

            <AlertDialogFooter>
              <AlertDialogClose disabled={pending} render={<Button variant="outline" />}>
                Voltar
              </AlertDialogClose>
              <Button onClick={onConfirm} disabled={pending} className="bg-st-cancel text-white hover:bg-st-cancel/90">
                {pending ? <LoaderCircle aria-hidden className="animate-spin" /> : <Ban aria-hidden />}
                Sim, cancelar
              </Button>
            </AlertDialogFooter>
          </>
        )}
      </AlertDialogContent>
    </AlertDialog>
  )
}

export { CancelAppointmentDialog }
