"use client"

import { User } from "lucide-react"

import { cn } from "@/shared/utils/cn"

import { STATUS_FROM_API, type Appointment } from "../types/appointment"
import { shortName } from "../utils/format"
import { getAppointmentStatusLabel } from "./appointment-status-badge"
import { STATUS_STYLE } from "./status-style"

/** Abaixo desta altura o card mostra só duas linhas curtas. */
const COMPACT_HEIGHT = 44
/** Na semana, altura mínima para caber hora, serviço e cliente (3 linhas + respiro ≈ 60px). */
const WEEK_FULL_HEIGHT = 60

type AppointmentCardProps = {
  appointment: Appointment
  /** Altura do card em px, decidida pela duração. */
  height: number
  /** `day`: colunas por profissional (tela 22) · `week`: dias da semana (tela 24). */
  variant: "day" | "week"
  style?: React.CSSProperties
  onOpen: (appointment: Appointment) => void
}

/** Card de um atendimento na grade da agenda; abre o detalhe (telas 20 · 20a · 20b). */
function AppointmentCard({ appointment, height, variant, style, onOpen }: AppointmentCardProps) {
  const { service, customer, startTime, endTime, status } = appointment
  const styles = STATUS_STYLE[status]
  const compact = height < COMPACT_HEIGHT
  const title = cn(styles.accent, styles.strike && "line-through")
  const label = `${service.name}, ${customer.name}, ${startTime} às ${endTime}, ${getAppointmentStatusLabel(STATUS_FROM_API[status])}`

  return (
    <button
      type="button"
      aria-label={label}
      onClick={() => onOpen(appointment)}
      style={{ ...style, height }}
      className={cn(
        "absolute flex cursor-pointer flex-col overflow-hidden rounded-sm border-l-3 text-left outline-none transition-shadow hover:shadow-md focus-visible:z-10 focus-visible:ring-3 focus-visible:ring-ring/30",
        compact ? "justify-center gap-px px-2 py-0.5" : "gap-0.75 px-2.25 py-1.5",
        styles.card
      )}
    >
      {variant === "week" && compact ? (
        // Pouco espaço (≤ 30 min): hora e serviço numa linha só.
        <span className="flex min-w-0 items-baseline gap-1">
          <span className={cn("shrink-0 text-[10.5px] leading-tight font-bold", styles.accent)}>{startTime}</span>
          <span className={cn("min-w-0 truncate text-xs leading-tight font-bold", title)}>{service.name}</span>
        </span>
      ) : variant === "week" ? (
        <>
          <span className={cn("shrink-0 text-[10.5px] leading-tight font-bold", styles.accent)}>
            {startTime}
          </span>
          <span className={cn("shrink-0 truncate text-xs leading-tight font-bold", title)}>{service.name}</span>
          {height >= WEEK_FULL_HEIGHT && (
            <span className="shrink-0 truncate text-[11px] leading-tight text-subtle">{shortName(customer.name)}</span>
          )}
        </>
      ) : compact ? (
        <>
          <span className={cn("truncate text-xs leading-tight font-bold", title)}>{service.name}</span>
          <span className="truncate text-[11px] leading-tight text-subtle">
            {startTime} · {customer.name}
          </span>
        </>
      ) : (
        <>
          <span className="flex min-w-0 items-baseline gap-2">
            <span className={cn("min-w-0 flex-1 truncate text-[12.5px] leading-tight font-bold", title)}>
              {service.name}
            </span>
            <span className="shrink-0 text-[11px] leading-tight text-subtle tabular-nums">
              {startTime}-{endTime}
            </span>
          </span>
          <span className="flex min-w-0 items-center gap-1 text-xs leading-tight text-subtle">
            <User aria-hidden className="size-3 shrink-0" />
            <span className="truncate">{customer.name}</span>
          </span>
        </>
      )}
    </button>
  )
}

export { AppointmentCard }
