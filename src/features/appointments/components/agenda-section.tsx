import { cacheLife } from "next/cache"
import { unstable_rethrow } from "next/navigation"

import { ApiError, getCurrentUser, type CurrentUser } from "@/features/auth"
import { listCustomers } from "@/features/customers"
import { listProfessionals, type Professional } from "@/features/professionals"
import { listServices } from "@/features/services"
import { WEEK_DAYS } from "@/features/users/types/user"

import { listAppointments } from "../services/appointments-api"
import type { AgendaFilters, AgendaProfessional, Appointment } from "../types/appointment"
import { minutesNowInTimeZone, todayInTimeZone } from "../utils/agenda-date"
import {
  agendaPeriod,
  parseAgendaFilters,
  parseAppointmentParam,
  parseCustomerParam,
} from "../utils/agenda-filters"
import { canManageAppointments } from "../utils/appointment-rules"
import { AgendaBoard } from "./agenda-board"

type AgendaSectionProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}

/** Número do dia no JavaScript (0 = domingo) a partir do dia da API. */
const WEEKDAY_NUMBER = Object.fromEntries(WEEK_DAYS.map((day, index) => [day, (index + 1) % 7]))

/** Profissional da API → coluna e opção da agenda. */
function toAgendaProfessional(professional: Professional): AgendaProfessional {
  return {
    id: professional.id,
    name: professional.name,
    specialtyIds: professional.specialties.map((specialty) => specialty.id),
    workDays: professional.workDays.map((day) => WEEKDAY_NUMBER[day]),
    hours: Object.fromEntries(
      professional.workSchedule.map((day) => [WEEKDAY_NUMBER[day.dayOfWeek], day.timeRanges])
    ),
  }
}

/**
 * Dia e hora de agora no fuso do salão, com cache curto (30 s) no navegador.
 * Sem cache, a hora tornaria a agenda dinâmica a cada visita e ela não
 * poderia ser pré-carregada pelo menu. O valor envelhecido não aparece: o
 * relógio do `AgendaBoard` se acerta no navegador assim que a tela monta.
 * Só perto da meia-noite o dia padrão pode ser o anterior por até 30 s.
 */
async function readAgendaClock() {
  "use cache: private"
  cacheLife({ stale: 30 })
  const now = new Date()
  return { today: todayInTimeZone(now), nowMinutes: minutesNowInTimeZone(now) }
}

/**
 * Busca a agenda do período com os filtros da URL. Lê a sessão e a URL, então
 * deve ficar dentro de um `<Suspense>`.
 *
 * - Administrador e Recepcionista veem todos os profissionais e agendam.
 * - O Profissional vê só a própria agenda (a API filtra) e não agenda.
 */
async function AgendaSection({ searchParams }: AgendaSectionProps) {
  const [currentUser, params, { today, nowMinutes }] = await Promise.all([
    getCurrentUser(),
    searchParams,
    readAgendaClock(),
  ])
  const filters = parseAgendaFilters(params, today)
  const data = await loadAgenda(currentUser, filters)

  return (
    // A chave remonta a agenda a cada consulta: o detalhe aberto vale para o período carregado.
    <AgendaBoard
      key={JSON.stringify(filters)}
      filters={filters}
      role={currentUser.role}
      today={today}
      nowMinutes={nowMinutes}
      initialCustomerId={parseCustomerParam(params)}
      initialAppointmentId={parseAppointmentParam(params)}
      {...data}
    />
  )
}

async function loadAgenda(currentUser: CurrentUser, filters: AgendaFilters) {
  const period = agendaPeriod(filters)

  if (!canManageAppointments(currentUser.role)) {
    // O Profissional: a API devolve só os agendamentos dele; ele é a única coluna.
    const appointments = await listAppointments(period)
    const self = appointments[0]?.professional ?? { id: currentUser.id, name: currentUser.name }
    const professional: AgendaProfessional = { id: self.id, name: self.name, specialtyIds: [], workDays: [], hours: {} }
    return {
      appointments,
      professionals: [professional],
      weekProfessionalId: professional.id,
      customers: [],
      services: [],
    }
  }

  const [professionalsData, customers, services] = await Promise.all([
    listProfessionals(),
    listCustomers(),
    listServices(),
  ])
  const professionals = professionalsData.map(toAgendaProfessional)

  // A semana é de um profissional só: o filtrado ou, em "Todos", o primeiro.
  const weekProfessionalId =
    filters.view === "semana"
      ? (professionals.find((professional) => professional.id === filters.professionalId)?.id ??
        professionals[0]?.id ??
        null)
      : null
  const professionalId = filters.view === "semana" ? weekProfessionalId : filters.professionalId

  let appointments: Appointment[] = []
  if (professionalId !== null) {
    appointments = await listAppointments({
      ...period,
      professionalId: professionalId === "ALL" ? undefined : professionalId,
    }).catch((error: unknown) => {
      unstable_rethrow(error)
      // Profissional de um link antigo (ex.: perfil excluído): a agenda abre vazia em vez de quebrar.
      if (error instanceof ApiError && error.status === 400) return []
      throw error
    })
  }

  return {
    appointments,
    professionals,
    weekProfessionalId,
    customers: customers
      .map(({ id, name, phone }) => ({ id, name, phone }))
      .sort((a, b) => a.name.localeCompare(b.name, "pt-BR")),
    services: services.map(({ id, name, specialty, durationMinutes, price, active }) => ({
      id,
      name,
      specialtyId: specialty.id,
      durationMinutes,
      price,
      active,
    })),
  }
}

/** Mostra o conteúdo só para quem agenda (Administrador e Recepcionista). */
async function CanScheduleAppointments({ children }: { children: React.ReactNode }) {
  const currentUser = await getCurrentUser()
  return canManageAppointments(currentUser.role) ? children : null
}

export { AgendaSection, CanScheduleAppointments }
