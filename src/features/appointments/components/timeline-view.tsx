"use client"

import { CalendarDays, CheckCheck, ChevronRight, Clock, TrendingUp, UserRoundPlus } from "lucide-react"

import { Avatar } from "@/shared/components/ui/avatar"
import { cn } from "@/shared/utils/cn"
import { SCROLL_AREA_CLASS } from "@/shared/utils/scroll-area"

import { STATUS_FROM_API, type Appointment } from "../types/appointment"
import {
  appointmentProgress,
  currentAppointment,
  nextAppointment,
  summarizeDay,
} from "../utils/appointment-rules"
import { toMinutes } from "../utils/agenda-date"
import { firstName, formatPrice } from "../utils/format"
import { AppointmentStatusBadge } from "./appointment-status-badge"
import { STATUS_STYLE } from "./status-style"

type TimelineViewProps = {
  appointments: Appointment[]
  /** Minutos de agora quando a agenda mostra hoje; `null` em outros dias. */
  nowMinutes: number | null
  onOpen: (appointment: Appointment) => void
}

/** Tela 23 · Agenda diária · linha do tempo — RF24. */
function TimelineView({ appointments, nowMinutes, onOpen }: TimelineViewProps) {
  const sorted = [...appointments].sort(
    (a, b) => toMinutes(a.startTime) - toMinutes(b.startTime) || a.professional.name.localeCompare(b.professional.name)
  )

  return (
    <div className="flex min-h-0 flex-1 gap-4.5">
      <section
        aria-label="Atendimentos do dia"
        className={cn("min-h-0 flex-1 rounded-lg border border-border bg-surface shadow-sm", SCROLL_AREA_CLASS)}
      >
        {sorted.length === 0 ? (
          <p className="px-6 py-16 text-center ht-sub">Nenhum agendamento neste dia.</p>
        ) : (
          <ul>
            {sorted.map((appointment) => (
              <li key={appointment.id} className="border-b border-divider last:border-0">
                <TimelineRow appointment={appointment} onOpen={onOpen} />
              </li>
            ))}
          </ul>
        )}
      </section>

      <DaySummary appointments={appointments} nowMinutes={nowMinutes} onOpen={onOpen} />
    </div>
  )
}

function TimelineRow({ appointment, onOpen }: { appointment: Appointment; onOpen: (appointment: Appointment) => void }) {
  const { service, customer, professional, startTime, durationMinutes, price, status } = appointment
  const style = STATUS_STYLE[status]
  const faded = style.strike

  return (
    <button
      type="button"
      onClick={() => onOpen(appointment)}
      className="grid w-full cursor-pointer grid-cols-[3.25rem_3px_minmax(0,1fr)_8.5rem_6rem_8.5rem] items-center gap-x-3.5 px-4.5 py-2.75 text-left outline-none transition-colors hover:bg-canvas focus-visible:bg-canvas focus-visible:ring-3 focus-visible:ring-ring/25 focus-visible:ring-inset"
    >
      <span className={cn("flex flex-col items-end", faded && "opacity-60")}>
        <span className="text-[13.5px] font-bold text-ink tabular-nums">{startTime}</span>
        <span className="text-[10.5px] text-subtle-2">{durationMinutes}min</span>
      </span>
      <span aria-hidden className={cn("h-8 w-0.75 rounded-full", style.bar)} />
      <span className={cn("flex min-w-0 flex-col gap-0.5", faded && "opacity-60")}>
        <span className={cn("truncate text-[13.5px] font-semibold text-ink", faded && "line-through")}>{service.name}</span>
        <span className="truncate text-xs text-subtle">{customer.name}</span>
      </span>
      <span className={cn("flex min-w-0 items-center gap-2", faded && "opacity-60")}>
        <Avatar name={professional.name} className="size-6 text-[9.5px] ring-0" />
        <span className="truncate text-[12.5px] text-ink">{firstName(professional.name)}</span>
      </span>
      <span className={cn("text-right text-[13px] font-semibold text-ink tabular-nums", faded && "opacity-60")}>
        {formatPrice(price)}
      </span>
      <span className="flex justify-end">
        <AppointmentStatusBadge status={STATUS_FROM_API[status]} />
      </span>
    </button>
  )
}

function DaySummary({ appointments, nowMinutes, onOpen }: TimelineViewProps) {
  const summary = summarizeDay(appointments)
  const current = nowMinutes === null ? null : currentAppointment(appointments)
  const next = nowMinutes === null ? null : nextAppointment(appointments, nowMinutes)

  const stats = [
    { label: "Agendamentos", value: summary.total, icon: <CalendarDays /> },
    { label: "Concluídos", value: summary.completed, icon: <CheckCheck /> },
    { label: "A confirmar", value: summary.toConfirm, icon: <Clock /> },
    { label: "Em andamento", value: summary.inProgress, icon: <TrendingUp /> },
  ]

  return (
    <aside className={cn("flex w-78 shrink-0 flex-col gap-3.5", SCROLL_AREA_CLASS)}>
      <section aria-labelledby="day-summary-title" className="rounded-lg border border-border bg-surface p-4.5 shadow-sm">
        <h2 id="day-summary-title" className="ht-eyebrow text-subtle">
          Resumo do dia
        </h2>
        <ul className="mt-3.5 grid grid-cols-2 gap-x-4 gap-y-4">
          {stats.map((stat) => (
            <li key={stat.label} className="flex flex-col gap-1.5">
              <span aria-hidden className="flex size-7 items-center justify-center rounded-[8px] bg-green-tint text-green [&_svg]:size-3.75">
                {stat.icon}
              </span>
              <span className="font-heading text-[22px] leading-none font-bold text-ink tabular-nums">{stat.value}</span>
              <span className="text-xs text-subtle">{stat.label}</span>
            </li>
          ))}
        </ul>
        <div className="mt-4 flex items-center justify-between border-t border-divider pt-3.5">
          <span className="text-[13px] text-subtle">Cancelados</span>
          <span className="font-heading text-base font-bold text-st-confirm tabular-nums">{summary.canceled}</span>
        </div>
      </section>

      {current && nowMinutes !== null && (
        <button
          type="button"
          onClick={() => onOpen(current)}
          className="flex cursor-pointer flex-col gap-3.5 rounded-lg bg-green-d p-4.5 text-left shadow-sm outline-none transition-shadow hover:shadow-md focus-visible:ring-3 focus-visible:ring-gold/40"
        >
          <span className="flex items-center gap-1.5 text-[10.5px] font-bold tracking-[0.08em] text-gold uppercase">
            <Clock aria-hidden className="size-3.5" />
            Em andamento agora
          </span>
          <span className="flex min-w-0 items-center gap-3">
            <Avatar name={current.customer.name} className="size-10 bg-green text-[13px] ring-0" />
            <span className="flex min-w-0 flex-col gap-0.5">
              <span className="truncate font-heading text-base font-bold text-white">{current.customer.name}</span>
              <span className="truncate text-xs text-panel-text">
                {current.service.name} · {current.professional.name}
              </span>
            </span>
          </span>
          <span
            role="progressbar"
            aria-label="Andamento do atendimento"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(appointmentProgress(current, nowMinutes) * 100)}
            className="h-1.25 w-full overflow-hidden rounded-full bg-white/15"
          >
            <span
              className="block h-full rounded-full bg-gold transition-[width]"
              style={{ width: `${appointmentProgress(current, nowMinutes) * 100}%` }}
            />
          </span>
          <span className="flex justify-between text-[11px] text-panel-muted">
            <span>{current.startTime} · iniciado</span>
            <span>termina {current.endTime}</span>
          </span>
        </button>
      )}

      {next && (
        <button
          type="button"
          onClick={() => onOpen(next)}
          className="flex cursor-pointer items-center gap-3 rounded-lg border border-border bg-surface px-4 py-3.5 text-left shadow-sm outline-none transition-colors hover:border-green-border focus-visible:ring-3 focus-visible:ring-ring/25"
        >
          <span aria-hidden className="flex size-9 shrink-0 items-center justify-center rounded-[9px] bg-gold-l text-gold-d [&_svg]:size-4.25">
            <UserRoundPlus />
          </span>
          <span className="flex min-w-0 flex-1 flex-col gap-0.5">
            <span className="truncate text-[13.5px] font-semibold text-ink">Próximo: {next.customer.name}</span>
            <span className="truncate text-xs text-subtle">
              {next.startTime} · {next.service.name} · {firstName(next.professional.name)}
            </span>
          </span>
          <ChevronRight aria-hidden className="size-4 shrink-0 text-subtle-2" />
        </button>
      )}
    </aside>
  )
}

export { TimelineView }
