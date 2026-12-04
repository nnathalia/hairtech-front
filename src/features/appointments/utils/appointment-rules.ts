import type { UserRole } from "@/features/auth/types/auth"

import type { ApiAppointmentStatus, Appointment } from "../types/appointment"
import { toMinutes } from "./agenda-date"

/** Ações do detalhe do agendamento (telas 20 · 20a · 20b). */
export type AppointmentAction = "edit" | "cancel" | "confirm" | "start" | "complete" | "no_show"

/** Ações de destaque (botão dourado): avançam o atendimento. */
export type PrimaryAppointmentAction = Extract<AppointmentAction, "confirm" | "start" | "complete">

/** Status enviado à API por cada ação de status. */
export const ACTION_STATUS: Record<Exclude<AppointmentAction, "edit">, ApiAppointmentStatus> = {
  confirm: "CONFIRMED",
  start: "IN_PROGRESS",
  complete: "COMPLETED",
  no_show: "NO_SHOW",
  cancel: "CANCELED",
}

/** Administrador e Recepcionista agendam, editam, confirmam e cancelam. */
export function canManageAppointments(role: UserRole) {
  return role === "ADMIN" || role === "RECEPTIONIST"
}

type ActionContext = { role: UserRole; today: string }

/**
 * O que cada perfil pode fazer com o agendamento no status atual. A API confere
 * de novo; aqui é só para não oferecer o que ela vai recusar.
 *
 * - `primary`: a ação de destaque (botão dourado), quando houver.
 * - `secondary`: as ações ao lado (Editar, Cancelar, Não compareceu).
 */
export function appointmentActions(appointment: Appointment, { role, today }: ActionContext) {
  const manage = canManageAppointments(role)
  const secondary: AppointmentAction[] = []
  let primary: PrimaryAppointmentAction | null = null

  switch (appointment.status) {
    case "SCHEDULED":
      if (manage) {
        secondary.push("edit", "cancel")
        primary = "confirm"
      }
      break
    case "CONFIRMED":
      if (manage) secondary.push("edit", "cancel")
      // Início manual só no dia do agendamento (no fuso do salão).
      if (appointment.date === today) primary = "start"
      break
    case "IN_PROGRESS":
      secondary.push("no_show")
      primary = "complete"
      break
  }

  return { primary, secondary }
}

/** Contagens do "Resumo do dia" (tela 23). */
export function summarizeDay(appointments: readonly Appointment[]) {
  const count = (status: ApiAppointmentStatus) => appointments.filter((item) => item.status === status).length
  return {
    total: appointments.length,
    completed: count("COMPLETED"),
    toConfirm: count("SCHEDULED"),
    inProgress: count("IN_PROGRESS"),
    canceled: count("CANCELED"),
  }
}

const byStart = (a: Appointment, b: Appointment) => toMinutes(a.startTime) - toMinutes(b.startTime)

/** "Em andamento agora": o atendimento em andamento que começou primeiro. */
export function currentAppointment(appointments: readonly Appointment[]) {
  return appointments.filter((item) => item.status === "IN_PROGRESS").sort(byStart)[0] ?? null
}

/** "Próximo": o primeiro agendado ou confirmado que ainda não começou. */
export function nextAppointment(appointments: readonly Appointment[], nowMinutes: number) {
  return (
    appointments
      .filter(
        (item) =>
          (item.status === "SCHEDULED" || item.status === "CONFIRMED") && toMinutes(item.startTime) >= nowMinutes
      )
      .sort(byStart)[0] ?? null
  )
}

/** Quanto do atendimento já passou, de 0 a 1. */
export function appointmentProgress(appointment: Appointment, nowMinutes: number) {
  const start = toMinutes(appointment.startTime)
  const end = toMinutes(appointment.endTime)
  if (end <= start) return 1
  return Math.min(1, Math.max(0, (nowMinutes - start) / (end - start)))
}
