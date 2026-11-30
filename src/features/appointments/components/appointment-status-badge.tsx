import { Badge, type BadgeProps } from "@/shared/components/ui/badge"

import type { AppointmentStatus } from "../types/appointment-status"

const STATUS_CONFIG: Record<
  AppointmentStatus,
  { label: string; tone: NonNullable<BadgeProps["tone"]> }
> = {
  agendado: { label: "Agendado", tone: "pending" },
  confirmado: { label: "Confirmado", tone: "success" },
  em_andamento: { label: "Em andamento", tone: "info" },
  concluido: { label: "Concluído", tone: "done" },
  cancelado: { label: "Cancelado", tone: "danger" },
  nao_compareceu: { label: "Não compareceu", tone: "neutral" },
}

type AppointmentStatusBadgeProps = Omit<BadgeProps, "tone" | "children"> & {
  status: AppointmentStatus
}

function AppointmentStatusBadge({ status, ...props }: AppointmentStatusBadgeProps) {
  const { label, tone } = STATUS_CONFIG[status]

  return (
    <Badge tone={tone} dot data-status={status} {...props}>
      {label}
    </Badge>
  )
}

function getAppointmentStatusLabel(status: AppointmentStatus): string {
  return STATUS_CONFIG[status].label
}

export { AppointmentStatusBadge, getAppointmentStatusLabel }
