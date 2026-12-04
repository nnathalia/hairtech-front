import { TriangleAlert } from "lucide-react"

import { formatDay, type ScheduleConflictAppointment } from "@/shared/utils/time-ranges"

/** Quantos agendamentos em conflito listar antes do "e mais N". */
const CONFLICTS_SHOWN = 5

type ScheduleConflictNoticeProps = {
  message: string
  appointments: ScheduleConflictAppointment[]
  /** Mostra "com <profissional>" (útil no turno padrão, que vale para vários). */
  showProfessional?: boolean
}

/** 409: agendamentos futuros que ficariam fora das novas faixas (RN29). */
function ScheduleConflictNotice({ message, appointments, showProfessional = true }: ScheduleConflictNoticeProps) {
  const shown = appointments.slice(0, CONFLICTS_SHOWN)
  const hidden = appointments.length - shown.length

  return (
    <div
      role="alert"
      className="mt-3.5 flex flex-col gap-2.5 rounded-lg border border-st-cancel-border bg-st-cancel-bg px-3.5 py-3 text-[12.5px] text-st-cancel"
    >
      <p className="flex items-start gap-2.5 font-medium">
        <TriangleAlert aria-hidden className="mt-px size-4 shrink-0" />
        {message}
      </p>
      {shown.length > 0 && (
        <ul className="flex flex-col gap-1 pl-6.5 text-ink">
          {shown.map((appointment) => (
            <li key={appointment.id}>
              <strong className="font-semibold">
                {formatDay(appointment.date)} às {appointment.startTime}
              </strong>{" "}
              · {appointment.customer?.name} · {appointment.service?.name}
              {showProfessional && appointment.professional?.name && ` · com ${appointment.professional.name}`}
            </li>
          ))}
          {hidden > 0 && <li className="text-subtle">e mais {hidden}.</li>}
        </ul>
      )}
    </div>
  )
}

export { ScheduleConflictNotice }
