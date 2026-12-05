"use client"

import * as React from "react"
import { useRouter } from "next/navigation"

import type { UserRole } from "@/features/auth/types/auth"
import { Avatar } from "@/shared/components/ui/avatar"
import { cn } from "@/shared/utils/cn"

import type { AgendaCustomer, AgendaFilters, AgendaProfessional, AgendaService, Appointment } from "../types/appointment"
import { minutesNowInTimeZone, todayInTimeZone, weekDates, weekdayOf, weekdayShort } from "../utils/agenda-date"
import { agendaHref, agendaPeriod, shiftDate } from "../utils/agenda-filters"
import { gridHours } from "../utils/agenda-layout"
import { canManageAppointments } from "../utils/appointment-rules"
import { AgendaToolbar } from "./agenda-toolbar"
import { AppointmentDetailSheet } from "./appointment-detail-sheet"
import { useAppointmentDialog } from "./appointment-dialog-context"
import { AppointmentFormDialog } from "./appointment-form-dialog"
import { LEGEND_STATUSES, STATUS_STYLE } from "./status-style"
import { TimeGrid, type TimeGridColumn } from "./time-grid"
import { TimelineView } from "./timeline-view"

type AgendaBoardProps = {
  filters: AgendaFilters
  role: UserRole
  /** Hoje e os minutos de agora no servidor; o relógio segue no navegador. */
  today: string
  nowMinutes: number
  appointments: Appointment[]
  /** Profissionais (colunas e filtro); para o Profissional, só ele mesmo. */
  professionals: AgendaProfessional[]
  /** Profissional da semana: o filtro, ou o primeiro quando está em "Todos". */
  weekProfessionalId: string | null
  customers: AgendaCustomer[]
  services: (AgendaService & { active: boolean })[]
  /** Cliente pedido pela URL (perfil do cliente → "Novo agendamento"). */
  initialCustomerId: string | null
  /** Agendamento pedido pela URL (busca global): abre o detalhe. */
  initialAppointmentId: string | null
}

/** Telas 22 · 23 · 24 · Agenda diária (colunas e linha do tempo) e semanal — RF24. */
function AgendaBoard({
  filters,
  role,
  today: serverToday,
  nowMinutes: serverNow,
  appointments,
  professionals,
  weekProfessionalId,
  customers,
  services,
  initialCustomerId,
  initialAppointmentId,
}: AgendaBoardProps) {
  const router = useRouter()
  const [, startTransition] = React.useTransition()
  const { openCreate, openEdit } = useAppointmentDialog()
  const clock = useAgendaClock(serverToday, serverNow)
  useAgendaAutoRefresh()
  const today = clock.today
  const [selected, setSelected] = React.useState<Appointment | null>(null)
  const manage = canManageAppointments(role)

  // A versão mais recente do agendamento aberto vem da própria agenda (atualizada após cada ação).
  const openAppointment = selected ? (appointments.find((item) => item.id === selected.id) ?? selected) : null

  // Perfil do cliente → "Novo agendamento": abre o modal com o cliente e limpa a URL.
  const handledCustomer = React.useRef(false)
  React.useEffect(() => {
    if (!initialCustomerId || handledCustomer.current) return
    handledCustomer.current = true
    if (manage) openCreate({ customerId: initialCustomerId })
    router.replace(agendaHref(filters, serverToday), { scroll: false })
  }, [initialCustomerId, manage, openCreate, router, filters, serverToday])

  // Busca global → agendamento: abre o detalhe (ajuste de estado na renderização) e
  // limpa a URL. A agenda não remonta quando o agendamento é do dia já aberto,
  // então o id tratado volta a `null` junto com a URL, e o mesmo pode ser aberto de novo.
  const [handledAppointmentId, setHandledAppointmentId] = React.useState<string | null>(null)
  if (initialAppointmentId !== handledAppointmentId) {
    setHandledAppointmentId(initialAppointmentId)
    const found = initialAppointmentId && appointments.find((item) => item.id === initialAppointmentId)
    if (found) setSelected(found)
  }
  React.useEffect(() => {
    if (initialAppointmentId) router.replace(agendaHref(filters, serverToday), { scroll: false })
  }, [initialAppointmentId, router, filters, serverToday])

  function navigate(changes: Partial<AgendaFilters>) {
    startTransition(() => router.push(agendaHref(filters, serverToday, changes), { scroll: false }))
  }

  function handleSaved(appointment: Appointment, mode: "create" | "edit") {
    if (mode === "edit") setSelected(appointment)
    // Agendado para outro período: leva a agenda até ele.
    const { dateFrom, dateTo } = agendaPeriod(filters)
    if (appointment.date < dateFrom || appointment.date > dateTo) navigate({ date: appointment.date })
  }

  const isWeek = filters.view === "semana"
  const dayNow = filters.date === today ? clock.minutes : null

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-4">
      <AgendaToolbar
        filters={filters}
        today={serverToday}
        count={appointments.length}
        professionals={professionals}
        weekProfessionalId={weekProfessionalId}
        showProfessionalFilter={manage}
        onChange={navigate}
        onShift={(direction) => navigate({ date: shiftDate(filters, direction) })}
      />

      {isWeek ? (
        <WeekGrid
          filters={filters}
          today={today}
          nowMinutes={clock.minutes}
          appointments={appointments}
          professional={professionals.find((item) => item.id === weekProfessionalId) ?? null}
          onOpen={setSelected}
        />
      ) : filters.view === "linha" ? (
        <TimelineView appointments={appointments} nowMinutes={dayNow} onOpen={setSelected} />
      ) : (
        <>
          <DayColumns
            filters={filters}
            nowMinutes={dayNow}
            appointments={appointments}
            professionals={professionals}
            onOpen={setSelected}
          />
          <StatusLegend />
        </>
      )}

      <AppointmentDetailSheet
        appointment={openAppointment}
        role={role}
        today={today}
        onClose={() => setSelected(null)}
        onEdit={openEdit}
        onChanged={setSelected}
      />

      {manage && (
        <AppointmentFormDialog
          customers={customers}
          services={services}
          professionals={professionals}
          today={today}
          defaultDate={isWeek ? (filters.date < today ? today : filters.date) : filters.date}
          defaultProfessionalId={
            isWeek ? weekProfessionalId : filters.professionalId === "ALL" ? null : filters.professionalId
          }
          onSaved={handleSaved}
        />
      )}
    </div>
  )
}

/** Dia e hora no fuso do salão, atualizados a cada 30 segundos (linha do horário atual, "Em andamento agora"). */
function useAgendaClock(initialToday: string, initialMinutes: number) {
  const [clock, setClock] = React.useState({ today: initialToday, minutes: initialMinutes })
  React.useEffect(() => {
    const tick = () => {
      const now = new Date()
      setClock({ today: todayInTimeZone(now), minutes: minutesNowInTimeZone(now) })
    }
    tick()
    const timer = window.setInterval(tick, 30_000)
    return () => window.clearInterval(timer)
  }, [])
  return clock
}

/** Intervalo entre as atualizações automáticas da agenda. */
const AUTO_REFRESH_MS = 30_000

/**
 * Busca a agenda de novo a cada 30 segundos e ao voltar para a aba. O status
 * também muda sozinho na API (job: em andamento, concluído…), e sem isso só
 * apareceria ao recarregar a página. O cache da agenda é privado (fica no
 * navegador), então o `refresh()` lê a API de novo. Com a aba escondida não
 * busca nada; a transição mantém a tela na troca, sem voltar ao skeleton.
 */
function useAgendaAutoRefresh() {
  const router = useRouter()
  React.useEffect(() => {
    let lastRefresh = Date.now()
    const refresh = () => {
      lastRefresh = Date.now()
      React.startTransition(() => router.refresh())
    }
    const timer = window.setInterval(() => {
      if (document.visibilityState === "visible") refresh()
    }, AUTO_REFRESH_MS)
    const onVisible = () => {
      if (document.visibilityState === "visible" && Date.now() - lastRefresh >= AUTO_REFRESH_MS) refresh()
    }
    document.addEventListener("visibilitychange", onVisible)
    return () => {
      window.clearInterval(timer)
      document.removeEventListener("visibilitychange", onVisible)
    }
  }, [router])
}

const cardClassName = "flex min-h-0 flex-1 flex-col overflow-hidden rounded-lg border border-border bg-surface shadow-sm"

type DayColumnsProps = {
  filters: AgendaFilters
  nowMinutes: number | null
  appointments: Appointment[]
  professionals: AgendaProfessional[]
  onOpen: (appointment: Appointment) => void
}

/** Tela 22 · Agenda diária em colunas: uma por profissional. */
function DayColumns({ filters, nowMinutes, appointments, professionals, onOpen }: DayColumnsProps) {
  const weekday = weekdayOf(filters.date)

  // Quem atende no dia (ou tem agendamento nele), ou só o profissional filtrado.
  const columns = new Map<string, { id: string; name: string }>()
  for (const professional of professionals) {
    const filtered = filters.professionalId !== "ALL"
    if (filtered ? professional.id === filters.professionalId : professional.workDays.includes(weekday)) {
      columns.set(professional.id, professional)
    }
  }
  for (const { professional } of appointments) {
    if (!columns.has(professional.id)) columns.set(professional.id, professional)
  }

  const visible = [...columns.values()]
  const shownProfessionals = professionals.filter((professional) => columns.has(professional.id))
  const { startHour, endHour } = gridHours(appointments, shownProfessionals, [filters.date])

  const gridColumns: TimeGridColumn[] = visible.map((professional) => {
    const own = appointments.filter((appointment) => appointment.professional.id === professional.id)
    return {
      key: professional.id,
      appointments: own,
      header: (
        <div className="flex items-center gap-2.5 px-3.5 py-2.75">
          <Avatar name={professional.name} size="sm" className="ring-0" />
          <div className="flex min-w-0 flex-col">
            <span className="truncate text-[13px] font-semibold text-ink">{professional.name}</span>
            <span className="text-[11px] text-subtle">
              {own.length} {own.length === 1 ? "atendimento" : "atendimentos"}
            </span>
          </div>
        </div>
      ),
    }
  })

  return (
    <section aria-label="Agenda do dia por profissional" className={cardClassName}>
      {gridColumns.length === 0 ? (
        <p className="m-auto px-6 py-16 text-center ht-sub">Nenhum profissional atende neste dia.</p>
      ) : (
        <TimeGrid
          columns={gridColumns}
          startHour={startHour}
          endHour={endHour}
          nowMinutes={nowMinutes}
          variant="day"
          columnClassName="min-w-55"
          scrollKey={`${filters.date}|${filters.professionalId}`}
          onOpen={onOpen}
        />
      )}
    </section>
  )
}

type WeekGridProps = {
  filters: AgendaFilters
  today: string
  nowMinutes: number
  appointments: Appointment[]
  professional: AgendaProfessional | null
  onOpen: (appointment: Appointment) => void
}

/** Tela 24 · Agenda semanal de um profissional: de segunda a sábado (e domingo, se ele atende). */
function WeekGrid({ filters, today, nowMinutes, appointments, professional, onOpen }: WeekGridProps) {
  const dates = weekDates(filters.date).filter(
    (date) =>
      weekdayOf(date) !== 0 ||
      professional?.workDays.includes(0) ||
      appointments.some((appointment) => appointment.date === date)
  )
  const { startHour, endHour } = gridHours(appointments, professional ? [professional] : [], dates)

  const columns: TimeGridColumn[] = dates.map((date) => {
    const isToday = date === today
    return {
      key: date,
      highlight: isToday,
      appointments: appointments.filter((appointment) => appointment.date === date),
      header: (
        <div className="flex flex-col items-center gap-0.5 py-2.25" aria-current={isToday ? "date" : undefined}>
          <span className={cn("text-[10.5px] font-semibold uppercase", isToday ? "text-green" : "text-subtle")}>
            {weekdayShort(date)}
          </span>
          <span className={cn("font-heading text-[17px] leading-none font-bold tabular-nums", isToday ? "text-green" : "text-ink")}>
            {Number(date.slice(8))}
          </span>
        </div>
      ),
    }
  })

  if (!professional && appointments.length === 0) {
    return (
      <section aria-label="Agenda da semana" className={cardClassName}>
        <p className="m-auto px-6 py-16 text-center ht-sub">Nenhum profissional ativo para mostrar a semana.</p>
      </section>
    )
  }

  return (
    <section aria-label="Agenda da semana" className={cardClassName}>
      <TimeGrid
        columns={columns}
        startHour={startHour}
        endHour={endHour}
        nowMinutes={dates.includes(today) ? nowMinutes : null}
        nowColumns={new Set([today])}
        variant="week"
        columnClassName="min-w-32"
        scrollKey={`${dates[0]}|${professional?.id ?? ""}`}
        onOpen={onOpen}
      />
    </section>
  )
}

/** Legenda dos estados (tela 22). */
function StatusLegend() {
  return (
    <p className="flex shrink-0 flex-wrap items-center gap-x-4 gap-y-1 text-[11.5px] text-subtle">
      <span className="text-subtle-2">Estados:</span>
      {LEGEND_STATUSES.map(({ status, label }) => (
        <span key={status} className="flex items-center gap-1.5">
          <span aria-hidden className={cn("size-1.75 rounded-full", STATUS_STYLE[status].dot)} />
          {label}
        </span>
      ))}
    </p>
  )
}

export { AgendaBoard }
