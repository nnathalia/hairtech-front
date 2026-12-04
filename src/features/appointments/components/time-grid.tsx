"use client"

import * as React from "react"

import { cn } from "@/shared/utils/cn"
import { SCROLL_AREA_CLASS } from "@/shared/utils/scroll-area"

import type { Appointment } from "../types/appointment"
import { fromMinutes, toMinutes } from "../utils/agenda-date"
import { placeAppointments } from "../utils/agenda-layout"
import { AppointmentCard } from "./appointment-card"

/** Altura de uma hora na grade, em px. */
const HOUR_HEIGHT = 64
const PX_PER_MINUTE = HOUR_HEIGHT / 60
/** Espaço acima da primeira hora, para o rótulo dela não ficar cortado. */
const TOP_GAP = 10
/** Menor card possível, para os atendimentos curtos continuarem legíveis. */
const MIN_CARD_HEIGHT = 26

export type TimeGridColumn = {
  key: string
  header: React.ReactNode
  /** Destaca a coluna (o dia de hoje na semana). */
  highlight?: boolean
  appointments: Appointment[]
}

type TimeGridProps = {
  columns: TimeGridColumn[]
  startHour: number
  endHour: number
  /** Minutos de agora quando a grade mostra hoje; `null` esconde a linha do horário atual. */
  nowMinutes: number | null
  /** Em quais colunas a linha do horário atual aparece (padrão: todas). */
  nowColumns?: ReadonlySet<string>
  variant: "day" | "week"
  /** Largura mínima de cada coluna (classe), para rolar na horizontal com muitos profissionais. */
  columnClassName?: string
  /** Chave que, ao mudar, rola a grade até o primeiro atendimento ou o horário atual. */
  scrollKey: string
  onOpen: (appointment: Appointment) => void
}

/** Grade de horários com uma coluna por profissional (tela 22) ou por dia (tela 24). */
function TimeGrid({
  columns,
  startHour,
  endHour,
  nowMinutes,
  nowColumns,
  variant,
  columnClassName,
  scrollKey,
  onOpen,
}: TimeGridProps) {
  const scrollRef = React.useRef<HTMLDivElement>(null)
  const hours = Array.from({ length: endHour - startHour }, (_, index) => startHour + index)
  const gridStart = startHour * 60
  const bodyHeight = (endHour - startHour) * HOUR_HEIGHT + TOP_GAP
  const offset = (minutes: number) => TOP_GAP + (minutes - gridStart) * PX_PER_MINUTE
  const showNow = nowMinutes !== null && nowMinutes >= gridStart && nowMinutes <= endHour * 60

  // Ao trocar de dia ou semana, leva a grade até o que interessa: o horário atual ou o primeiro atendimento.
  const firstStart = Math.min(
    ...columns.flatMap((column) => column.appointments.map((appointment) => toMinutes(appointment.startTime)))
  )
  const focus = showNow ? nowMinutes : Number.isFinite(firstStart) ? firstStart : null
  React.useEffect(() => {
    const element = scrollRef.current
    if (!element || focus === null) return
    element.scrollTop = Math.max(0, offset(focus) - 80)
    // Só ao mudar a chave: o relógio andando não deve mexer na rolagem.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scrollKey])

  return (
    <div ref={scrollRef} className={cn("relative min-h-0 flex-1", SCROLL_AREA_CLASS)}>
      <div className="flex min-w-fit flex-col">
        {/* Cabeçalho das colunas, fixo ao rolar. */}
        <div className="sticky top-0 z-20 flex border-b border-border bg-surface">
          <div aria-hidden className="sticky left-0 z-10 w-14 shrink-0 bg-surface" />
          {columns.map((column) => (
            <div
              key={column.key}
              className={cn(
                "min-w-0 flex-1 border-l border-border",
                column.highlight && "bg-green-tint",
                columnClassName
              )}
            >
              {column.header}
            </div>
          ))}
        </div>

        <div className="relative flex" style={{ height: bodyHeight }}>
          {/* Horas à esquerda. */}
          <div aria-hidden className="sticky left-0 z-10 w-14 shrink-0 bg-surface">
            {hours.map((hour) => (
              <span
                key={hour}
                className="absolute right-2.5 -translate-y-1/2 text-[11px] text-subtle-2 tabular-nums"
                style={{ top: offset(hour * 60) }}
              >
                {variant === "week" ? `${String(hour).padStart(2, "0")}h` : fromMinutes(hour * 60)}
              </span>
            ))}
            {showNow && variant === "day" && (
              <span
                className="absolute right-1.5 z-10 -translate-y-1/2 bg-surface px-0.5 text-[10.5px] font-bold text-st-cancel tabular-nums"
                style={{ top: offset(nowMinutes) }}
              >
                {fromMinutes(nowMinutes)}
              </span>
            )}
          </div>

          {columns.map((column) => (
            <div
              key={column.key}
              className={cn(
                "relative min-w-0 flex-1 border-l border-border",
                column.highlight && "bg-green-tint/35",
                columnClassName
              )}
            >
              {hours.map((hour) => (
                <span
                  key={hour}
                  aria-hidden
                  className="absolute inset-x-0 border-t border-divider"
                  style={{ top: offset(hour * 60) }}
                />
              ))}
              {placeAppointments(column.appointments).map(({ appointment, lane, lanes }) => {
                const start = toMinutes(appointment.startTime)
                const end = toMinutes(appointment.endTime)
                return (
                  <AppointmentCard
                    key={appointment.id}
                    appointment={appointment}
                    variant={variant}
                    onOpen={onOpen}
                    height={Math.max(MIN_CARD_HEIGHT, (end - start) * PX_PER_MINUTE - 3)}
                    style={{
                      top: offset(start) + 1,
                      left: `calc(${(lane / lanes) * 100}% + 3px)`,
                      width: `calc(${100 / lanes}% - 6px)`,
                    }}
                  />
                )
              })}
              {showNow && (!nowColumns || nowColumns.has(column.key)) && (
                <span
                  aria-hidden
                  className="pointer-events-none absolute inset-x-0 z-10 border-t-[1.5px] border-st-cancel"
                  style={{ top: offset(nowMinutes) }}
                />
              )}
            </div>
          ))}

          {showNow && variant === "day" && (
            <span
              aria-hidden
              className="pointer-events-none absolute left-14 z-10 size-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-st-cancel"
              style={{ top: offset(nowMinutes) }}
            />
          )}
        </div>
      </div>
    </div>
  )
}

export { TimeGrid }
