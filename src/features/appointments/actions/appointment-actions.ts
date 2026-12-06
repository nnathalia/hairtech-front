"use server"

import { refresh } from "next/cache"
import { unstable_rethrow } from "next/navigation"

import { ApiError, toUserMessage } from "@/features/auth"

import {
  changeAppointmentStatus,
  createAppointment,
  getAvailableSlots,
  updateAppointment,
  type AppointmentUpdatePayload,
} from "../services/appointments-api"
import {
  API_APPOINTMENT_STATUSES,
  type ApiAppointmentStatus,
  type AppointmentActionResult,
  type AvailableSlots,
} from "../types/appointment"
import { isCalendarDate } from "../utils/agenda-date"
import { NOTES_MAX_LENGTH } from "../utils/booking"

const INVALID_REQUEST = "Não foi possível ler os dados do agendamento. Recarregue a página e tente de novo."
const FORBIDDEN = "Seu perfil não pode fazer esta alteração no agendamento."
const SLOT_TAKEN = "Este horário acabou de ser ocupado. Escolha outro horário."
const STATUS_CHANGED = "O agendamento mudou enquanto você o alterava. Abra de novo para ver o status atual."
const NOT_FOUND = "Este agendamento não foi encontrado. Ele pode ter sido alterado por outra pessoa."

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
const TIME_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/

const isId = (value: unknown): value is string => typeof value === "string" && UUID_PATTERN.test(value)
const isDate = (value: unknown): value is string => typeof value === "string" && isCalendarDate(value)
const isTime = (value: unknown): value is string => typeof value === "string" && TIME_PATTERN.test(value)

function normalizeNotes(notes: unknown): string | null | undefined {
  if (notes === undefined) return undefined
  if (notes === null) return null
  if (typeof notes !== "string") return undefined
  const trimmed = notes.trim()
  return trimmed ? trimmed.slice(0, NOTES_MAX_LENGTH) : null
}

type SlotsInput = { professionalId: string; serviceId: string; date: string; ignoreAppointmentId?: string }

export type SlotsResult = { status: "success"; data: AvailableSlots } | { status: "error"; message: string }

/** RF20 — Horários do dia para o seletor do agendamento (livres e ocupados). */
export async function loadSlotsAction(input: SlotsInput): Promise<SlotsResult> {
  const { professionalId, serviceId, date, ignoreAppointmentId } = input ?? {}
  if (!isId(professionalId) || !isId(serviceId) || !isDate(date)) return { status: "error", message: INVALID_REQUEST }
  if (ignoreAppointmentId !== undefined && !isId(ignoreAppointmentId)) {
    return { status: "error", message: INVALID_REQUEST }
  }

  try {
    return { status: "success", data: await getAvailableSlots({ professionalId, serviceId, date, ignoreAppointmentId }) }
  } catch (error) {
    unstable_rethrow(error)
    return { status: "error", message: toUserMessage(error, { 403: FORBIDDEN }) }
  }
}

/** Erro da API para a tela: horário ocupado (409) vai para o seletor de horários. */
function errorResult(error: unknown): AppointmentActionResult {
  if (error instanceof ApiError && error.status === 409) {
    const message = error.messages.some((text) => text.includes("já tem um agendamento")) ? SLOT_TAKEN : STATUS_CHANGED
    return { status: "error", message, field: message === SLOT_TAKEN ? "slot" : undefined }
  }
  return { status: "error", message: toUserMessage(error, { 403: FORBIDDEN, 404: NOT_FOUND }) }
}

type CreateInput = {
  customerId: string
  serviceId: string
  professionalId: string
  date: string
  startTime: string
  notes?: string
}

/** Tela 19 · Novo agendamento — RF19. Regras de horário e especialidade são conferidas pela API. */
export async function createAppointmentAction(input: CreateInput): Promise<AppointmentActionResult> {
  const { customerId, serviceId, professionalId, date, startTime, notes } = input ?? {}
  if (!isId(customerId) || !isId(serviceId) || !isId(professionalId) || !isDate(date) || !isTime(startTime)) {
    return { status: "error", message: INVALID_REQUEST }
  }

  try {
    const appointment = await createAppointment({
      customerId,
      serviceId,
      professionalId,
      date,
      startTime,
      notes: normalizeNotes(notes) ?? null,
    })
    refresh()
    return { status: "success", appointment }
  } catch (error) {
    unstable_rethrow(error)
    return errorResult(error)
  }
}

type UpdateInput = {
  appointmentId: string
  /** Só os campos que mudaram. */
  changes: AppointmentUpdatePayload
}

/**
 * Tela 20c · Editar e reagendar — RF21. Serviço (RF21-NF03), data, horário e
 * profissional; o cliente não muda por aqui. A API recusa serviço inativo
 * como novo serviço (RF15-NF07) e recalcula duração e preço quando ele muda.
 */
export async function updateAppointmentAction(input: UpdateInput): Promise<AppointmentActionResult> {
  const { appointmentId, changes } = input ?? {}
  if (!isId(appointmentId) || !changes || typeof changes !== "object") {
    return { status: "error", message: INVALID_REQUEST }
  }

  const payload: AppointmentUpdatePayload = {}
  if (changes.serviceId !== undefined) {
    if (!isId(changes.serviceId)) return { status: "error", message: INVALID_REQUEST }
    payload.serviceId = changes.serviceId
  }
  if (changes.professionalId !== undefined) {
    if (!isId(changes.professionalId)) return { status: "error", message: INVALID_REQUEST }
    payload.professionalId = changes.professionalId
  }
  if (changes.date !== undefined) {
    if (!isDate(changes.date)) return { status: "error", message: INVALID_REQUEST }
    payload.date = changes.date
  }
  if (changes.startTime !== undefined) {
    if (!isTime(changes.startTime)) return { status: "error", message: INVALID_REQUEST }
    payload.startTime = changes.startTime
  }
  const notes = normalizeNotes(changes.notes)
  if (notes !== undefined) payload.notes = notes
  if (Object.keys(payload).length === 0) return { status: "error", message: "Nada foi alterado." }

  try {
    const appointment = await updateAppointment(appointmentId, payload)
    refresh()
    return { status: "success", appointment }
  } catch (error) {
    unstable_rethrow(error)
    return errorResult(error)
  }
}

/** Telas 20 · 20a · 20b · 21 — Confirmar, iniciar, concluir, não compareceu e cancelar (RF22 / RF23). */
export async function changeAppointmentStatusAction(
  appointmentId: string,
  status: ApiAppointmentStatus
): Promise<AppointmentActionResult> {
  if (!isId(appointmentId) || !API_APPOINTMENT_STATUSES.includes(status) || status === "SCHEDULED") {
    return { status: "error", message: INVALID_REQUEST }
  }

  try {
    const appointment = await changeAppointmentStatus(appointmentId, status)
    refresh()
    return { status: "success", appointment }
  } catch (error) {
    unstable_rethrow(error)
    return errorResult(error)
  }
}
