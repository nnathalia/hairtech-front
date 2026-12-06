import "server-only"

import { apiFetch, apiFetchCached } from "@/features/auth"

import type { ApiAppointmentStatus, Appointment, AvailableSlots } from "../types/appointment"

type Page<T> = { data: T[]; meta: { page: number; limit: number; total: number; totalPages: number } }

/** Máximo por página aceito pela API. */
const PAGE_SIZE = 100

type ListFilters = { dateFrom: string; dateTo: string; professionalId?: string }

/**
 * RF24 — Agendamentos do período, por data e horário. Junta as páginas: a
 * agenda mostra o dia (ou a semana) inteiro. Profissionais recebem só os próprios.
 */
export async function listAppointments({ dateFrom, dateTo, professionalId }: ListFilters): Promise<Appointment[]> {
  const fetchPage = (page: number) => {
    const query = new URLSearchParams({ dateFrom, dateTo, page: String(page), limit: String(PAGE_SIZE) })
    if (professionalId) query.set("professionalId", professionalId)
    // Cache curto (30 s): ir e voltar da agenda não espera a API.
    return apiFetchCached<Page<Appointment>>(`appointments?${query}`, "short")
  }

  const first = await fetchPage(1)
  if (first.meta.totalPages <= 1) return first.data

  const rest = await Promise.all(
    Array.from({ length: first.meta.totalPages - 1 }, (_, index) => fetchPage(index + 2))
  )
  return [first.data, ...rest.map((page) => page.data)].flat()
}

type SlotsQuery = { professionalId: string; serviceId: string; date: string; ignoreAppointmentId?: string }

/** RF20 — Horários do dia para o serviço com o profissional, livres e ocupados. */
export function getAvailableSlots({ professionalId, serviceId, date, ignoreAppointmentId }: SlotsQuery) {
  const query = new URLSearchParams({ professionalId, serviceId, date })
  if (ignoreAppointmentId) query.set("ignoreAppointmentId", ignoreAppointmentId)
  return apiFetch<AvailableSlots>(`appointments/available-slots?${query}`)
}

export type AppointmentCreatePayload = {
  customerId: string
  serviceId: string
  professionalId: string
  date: string
  startTime: string
  notes?: string | null
}

/** RF19 — Cria o agendamento (status Agendado). */
export function createAppointment(input: AppointmentCreatePayload) {
  return apiFetch<Appointment>("appointments", { method: "POST", body: input })
}

export type AppointmentUpdatePayload = Partial<
  Pick<AppointmentCreatePayload, "serviceId" | "professionalId" | "date" | "startTime" | "notes">
>

/** RF21 — Remarca ou transfere: só os campos enviados mudam. */
export function updateAppointment(id: string, input: AppointmentUpdatePayload) {
  return apiFetch<Appointment>(`appointments/${encodeURIComponent(id)}`, { method: "PATCH", body: input })
}

/** RF22 / RF23 — Muda o status seguindo o fluxo do agendamento. */
export function changeAppointmentStatus(id: string, status: ApiAppointmentStatus) {
  return apiFetch<Appointment>(`appointments/${encodeURIComponent(id)}/status`, {
    method: "PATCH",
    body: { status },
  })
}
