"use server"

import { unstable_rethrow } from "next/navigation"

import {
  addDays,
  appointmentHref,
  formatPhone,
  formatShortDate,
  getAppointmentStatusLabel,
  listAppointments,
  STATUS_FROM_API,
  todayInTimeZone,
} from "@/features/appointments"
import { toUserMessage } from "@/features/auth"
import { listCustomers } from "@/features/customers"

import type { GlobalSearchResult } from "../types/search"
import { MIN_SEARCH_LENGTH, searchAppointmentsGlobally, searchCustomersGlobally } from "../utils/global-search"

/** Período de agendamentos consultado: o último mês e os próximos três. */
const DAYS_BEFORE = 30
const DAYS_AFTER = 90

/** Limite do termo: ninguém digita um nome desse tamanho. */
const MAX_SEARCH_LENGTH = 100

const EMPTY: GlobalSearchResult = { status: "success", customers: [], appointments: [] }

/**
 * Busca global do cabeçalho: clientes (nome ou telefone) e agendamentos do
 * período (cliente, serviço ou profissional). O Profissional recebe só os
 * próprios clientes e agendamentos: o filtro é da API.
 */
export async function globalSearchAction(search: string): Promise<GlobalSearchResult> {
  if (typeof search !== "string") return EMPTY
  const term = search.trim().slice(0, MAX_SEARCH_LENGTH)
  if (term.length < MIN_SEARCH_LENGTH) return EMPTY

  const today = todayInTimeZone()

  try {
    const [customers, appointments] = await Promise.all([
      listCustomers(),
      listAppointments({ dateFrom: addDays(today, -DAYS_BEFORE), dateTo: addDays(today, DAYS_AFTER) }),
    ])

    return {
      status: "success",
      customers: searchCustomersGlobally(customers, term).map((customer) => ({
        id: customer.id,
        href: `/clientes/${customer.id}`,
        title: customer.name,
        description: formatPhone(customer.phone),
      })),
      appointments: searchAppointmentsGlobally(appointments, term, today).map((appointment) => ({
        id: appointment.id,
        href: appointmentHref(appointment),
        title: appointment.customer.name,
        description: `${appointment.service.name} · ${appointment.professional.name}`,
        when: `${formatShortDate(appointment.date, { withYear: false })} · ${appointment.startTime}`,
        status: getAppointmentStatusLabel(STATUS_FROM_API[appointment.status]),
      })),
    }
  } catch (error) {
    unstable_rethrow(error)
    return { status: "error", message: toUserMessage(error) }
  }
}
