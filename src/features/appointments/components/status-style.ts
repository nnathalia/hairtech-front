import type { ApiAppointmentStatus } from "../types/appointment"

/**
 * Cores dos cards e marcadores da agenda (telas 22 a 24) por status: fundo e
 * borda esquerda do card, cor do título (riscado nos que não acontecem) e do ponto da legenda.
 */
export const STATUS_STYLE: Record<ApiAppointmentStatus, { card: string; accent: string; strike: boolean; dot: string; bar: string }> = {
  SCHEDULED: {
    card: "bg-st-neutral-bg border-st-neutral",
    accent: "text-ink",
    strike: false,
    dot: "bg-st-neutral",
    bar: "bg-st-neutral",
  },
  CONFIRMED: {
    card: "bg-event-confirm-bg border-st-confirm",
    accent: "text-st-confirm",
    strike: false,
    dot: "bg-st-confirm",
    bar: "bg-st-confirm",
  },
  IN_PROGRESS: {
    card: "bg-info-bg border-st-progress",
    accent: "text-st-progress",
    strike: false,
    dot: "bg-st-progress",
    bar: "bg-st-progress",
  },
  COMPLETED: {
    card: "bg-event-done-bg border-st-done",
    accent: "text-st-done",
    strike: false,
    dot: "bg-st-done",
    bar: "bg-st-done",
  },
  CANCELED: {
    card: "bg-error-bg border-st-cancel opacity-70",
    accent: "text-st-cancel",
    strike: true,
    dot: "bg-st-cancel",
    bar: "bg-st-cancel/50",
  },
  NO_SHOW: {
    card: "bg-st-neutral-bg border-st-neutral opacity-70",
    accent: "text-st-neutral",
    strike: true,
    dot: "bg-st-neutral",
    bar: "bg-st-neutral/50",
  },
}

/** Estados da legenda, na ordem do protótipo. */
export const LEGEND_STATUSES: { status: ApiAppointmentStatus; label: string }[] = [
  { status: "SCHEDULED", label: "Agendado" },
  { status: "CONFIRMED", label: "Confirmado" },
  { status: "IN_PROGRESS", label: "Em andamento" },
  { status: "COMPLETED", label: "Concluído" },
  { status: "CANCELED", label: "Cancelado" },
]
