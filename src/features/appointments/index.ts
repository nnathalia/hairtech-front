// API pública da feature de agendamentos (RF19 a RF24).
// Outras partes da aplicação devem importar apenas daqui.
export { AgendaSection, AgendaSectionSkeleton, CanScheduleAppointments } from "./components/agenda-section"
export { AppointmentDialogProvider, NewAppointmentButton } from "./components/appointment-dialog-context"
export {
  AppointmentStatusBadge,
  getAppointmentStatusLabel,
} from "./components/appointment-status-badge"
export {
  APPOINTMENT_STATUSES,
  FINAL_APPOINTMENT_STATUSES,
  isFinalAppointmentStatus,
  type AppointmentStatus,
} from "./types/appointment-status"
