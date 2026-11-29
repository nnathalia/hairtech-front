// API pública da feature de agendamentos.
// Outras partes da aplicação devem importar apenas daqui.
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
