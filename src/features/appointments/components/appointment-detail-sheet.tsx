"use client"

import * as React from "react"
import { Ban, CalendarClock, CircleCheck, Contact, LoaderCircle, MessageCircle, Pencil, User } from "lucide-react"

import type { UserRole } from "@/features/auth/types/auth"
import { Avatar } from "@/shared/components/ui/avatar"
import { Button } from "@/shared/components/ui/button"
import { Sheet, SheetBody, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/shared/components/ui/sheet"
import { useToast } from "@/shared/components/ui/toast"
import { cn } from "@/shared/utils/cn"

import { changeAppointmentStatusAction } from "../actions/appointment-actions"
import { STATUS_FROM_API, type Appointment } from "../types/appointment"
import { formatDayWithWeekday } from "../utils/agenda-date"
import {
  ACTION_STATUS,
  appointmentActions,
  type AppointmentAction,
  type PrimaryAppointmentAction,
} from "../utils/appointment-rules"
import { formatPhone, formatPrice } from "../utils/format"
import { AppointmentStatusBadge } from "./appointment-status-badge"
import { CancelAppointmentDialog } from "./cancel-appointment-dialog"

type StatusAction = Exclude<AppointmentAction, "edit">

const PRIMARY_LABEL: Record<PrimaryAppointmentAction, string> = {
  confirm: "Confirmar agendamento",
  start: "Iniciar atendimento",
  complete: "Concluir atendimento",
}

const SUCCESS_TOAST: Record<StatusAction, { title: string; description: (appointment: Appointment) => string }> = {
  confirm: {
    title: "Agendamento confirmado",
    description: (a) => `${a.customer.name} · ${a.service.name} às ${a.startTime}.`,
  },
  start: { title: "Atendimento iniciado", description: (a) => `${a.service.name} de ${a.customer.name} em andamento.` },
  complete: {
    title: "Atendimento concluído",
    description: (a) => `${a.service.name} de ${a.customer.name} entrou no histórico do cliente.`,
  },
  no_show: {
    title: "Não comparecimento registrado",
    description: (a) => `O horário de ${a.professional.name} ficou livre na agenda.`,
  },
  cancel: { title: "Agendamento cancelado", description: () => "O horário voltou a ficar disponível na agenda." },
}

type AppointmentDetailSheetProps = {
  /** Agendamento aberto; `null` fecha o painel. */
  appointment: Appointment | null
  role: UserRole
  /** Hoje (AAAA-MM-DD): o início manual só vale no dia do agendamento. */
  today: string
  onClose: () => void
  onEdit: (appointment: Appointment) => void
  /** O agendamento como ficou depois de uma mudança de status. */
  onChanged: (appointment: Appointment) => void
}

/** Telas 20 · 20a · 20b · Detalhe do agendamento — RF22 / RF23. */
function AppointmentDetailSheet({ appointment, role, today, onClose, onEdit, onChanged }: AppointmentDetailSheetProps) {
  const toast = useToast()
  const [pending, startTransition] = React.useTransition()
  const [running, setRunning] = React.useState<StatusAction | null>(null)
  const [confirmingCancel, setConfirmingCancel] = React.useState(false)

  // Mantém o último agendamento enquanto o painel anima ao fechar.
  const [shown, setShown] = React.useState(appointment)
  if (appointment && appointment !== shown) setShown(appointment)

  function run(action: StatusAction) {
    if (!shown) return
    const target = shown
    setRunning(action)
    startTransition(async () => {
      const result = await changeAppointmentStatusAction(target.id, ACTION_STATUS[action])
      setRunning(null)
      if (result.status === "error") {
        toast.error({ title: "Não foi possível alterar o agendamento", description: result.message })
        return
      }
      setConfirmingCancel(false)
      onChanged(result.appointment)
      const message = SUCCESS_TOAST[action]
      toast.success({ title: message.title, description: message.description(result.appointment) })
    })
  }

  const actions = shown
    ? appointmentActions(shown, { role, today })
    : { primary: null, secondary: [] as AppointmentAction[] }
  const primary = actions.primary

  function secondaryButton(action: AppointmentAction) {
    if (!shown) return null
    switch (action) {
      case "edit":
        return (
          <Button key={action} variant="outline" disabled={pending} onClick={() => onEdit(shown)}>
            <Pencil aria-hidden />
            Editar
          </Button>
        )
      case "cancel":
        return (
          <Button key={action} variant="destructive" disabled={pending} onClick={() => setConfirmingCancel(true)}>
            <Ban aria-hidden />
            Cancelar
          </Button>
        )
      case "no_show":
        return (
          <Button key={action} variant="outline" disabled={pending} onClick={() => run("no_show")}>
            {running === "no_show" ? (
              <LoaderCircle aria-hidden className="animate-spin" />
            ) : (
              <Ban aria-hidden className="text-st-cancel" />
            )}
            Não compareceu
          </Button>
        )
      default:
        return null
    }
  }

  return (
    <>
      <Sheet
        open={appointment !== null}
        onOpenChange={(open) => {
          if (!open && !pending) onClose()
        }}
      >
        <SheetContent>
          <SheetHeader>
            <SheetTitle>Detalhes do agendamento</SheetTitle>
            <SheetDescription className="sr-only">
              Serviço, cliente, profissional, data e horário, e as ações permitidas no status atual.
            </SheetDescription>
          </SheetHeader>

          {shown && <AppointmentDetails appointment={shown} />}

          {(primary || actions.secondary.length > 0) && (
            <div className="flex shrink-0 flex-col gap-2.5 border-t border-border px-6 py-4.5">
              {actions.secondary.length > 0 && (
                <div className={cn("grid gap-2.5", actions.secondary.length > 1 ? "grid-cols-2" : "grid-cols-1")}>
                  {actions.secondary.map(secondaryButton)}
                </div>
              )}
              {primary && (
                <Button variant="gold" disabled={pending} onClick={() => run(primary)}>
                  {running === primary ? (
                    <LoaderCircle aria-hidden className="animate-spin" />
                  ) : (
                    <CircleCheck aria-hidden />
                  )}
                  {PRIMARY_LABEL[primary]}
                </Button>
              )}
            </div>
          )}
        </SheetContent>
      </Sheet>

      <CancelAppointmentDialog
        open={confirmingCancel && appointment !== null}
        appointment={shown}
        pending={running === "cancel"}
        onConfirm={() => run("cancel")}
        onClose={() => setConfirmingCancel(false)}
      />
    </>
  )
}

function AppointmentDetails({ appointment }: { appointment: Appointment }) {
  const { service, customer, professional, date, startTime, endTime, durationMinutes, price, status, notes } =
    appointment

  return (
    <SheetBody>
      <AppointmentStatusBadge status={STATUS_FROM_API[status]} className="self-start" />
      <div className="mt-3.5 flex items-baseline justify-between gap-4">
        <p className="min-w-0 font-heading text-[23px] font-bold tracking-tight wrap-break-word text-ink">
          {service.name}
        </p>
        <p className="shrink-0 font-heading text-xl font-bold text-green">{formatPrice(price)}</p>
      </div>
      <p className="mt-0.5 text-[12.5px] text-subtle">{durationMinutes} minutos de atendimento</p>

      <dl className="mt-3.25 flex flex-col">
        <DetailRow icon={<User />} label="Cliente">
          <span className="flex min-w-0 items-center gap-2.25">
            <Avatar name={customer.name} className="size-6.5 text-[9.5px] ring-0" />
            <span className="truncate text-[13.5px] font-semibold text-ink">{customer.name}</span>
            {customer.phone && (
              <span className="shrink-0 text-[12.5px] text-subtle">· {formatPhone(customer.phone)}</span>
            )}
          </span>
        </DetailRow>
        <DetailRow icon={<Contact />} label="Profissional">
          <span className="flex min-w-0 items-center gap-2.25">
            <Avatar name={professional.name} className="size-6.5 text-[9.5px] ring-0" />
            <span className="truncate text-[13.5px] font-semibold text-ink">{professional.name}</span>
          </span>
        </DetailRow>
        <DetailRow icon={<CalendarClock />} label="Data e horário">
          <span className="text-[13.5px] font-semibold text-ink">
            {formatDayWithWeekday(date)} · {startTime} - {endTime}
          </span>
        </DetailRow>
        <DetailRow icon={<MessageCircle />} label="Observações">
          <span className="text-[13.5px] wrap-break-word whitespace-pre-line text-ink">
            {notes?.trim() || "Sem observações."}
          </span>
        </DetailRow>
      </dl>
    </SheetBody>
  )
}

function DetailRow({ icon, label, children }: { icon: React.ReactNode; label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-start gap-3 border-b border-divider py-3.25">
      <span aria-hidden className="text-subtle [&_svg]:size-4.25">
        {icon}
      </span>
      <div className="flex min-w-0 flex-1 flex-col gap-0.75">
        <dt className="text-xs text-subtle">{label}</dt>
        <dd className="flex min-w-0 flex-col gap-0.5">{children}</dd>
      </div>
    </div>
  )
}

export { AppointmentDetailSheet }
