// API pública da feature de agendamentos (RF19 a RF24).
// Outras partes da aplicação devem importar apenas daqui.
export { AgendaSection, CanScheduleAppointments } from "./components/agenda-section"
export { AgendaSectionSkeleton } from "./components/agenda-skeleton"
export { AppointmentDialogProvider, NewAppointmentButton } from "./components/appointment-dialog-context"
export {
  AppointmentStatusBadge,
  getAppointmentStatusLabel,
} from "./components/appointment-status-badge"
export { listAppointments } from "./services/appointments-api"
export { STATUS_FROM_API, type Appointment } from "./types/appointment"
export { addDays, formatShortDate, todayInTimeZone } from "./utils/agenda-date"
export { appointmentHref } from "./utils/agenda-filters"
export { formatPhone } from "./utils/format"
export {
  APPOINTMENT_STATUSES,
  FINAL_APPOINTMENT_STATUSES,
  isFinalAppointmentStatus,
  type AppointmentStatus,
} from "./types/appointment-status"
