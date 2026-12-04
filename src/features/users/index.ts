// API pública da feature de usuários e permissões (RF05 / RF06 / RF07).
// Outras partes da aplicação devem importar apenas daqui.
export { AccessControlSection, AccessControlSectionSkeleton } from "./components/access-control-section"
export { AccessDeniedDialog } from "./components/access-denied-dialog"
export { NewUserButton, UserDialogProvider } from "./components/user-dialog-context"
export { AdminOnly, UsersSection, UsersSectionSkeleton } from "./components/users-section"
export { listUsers } from "./services/users-api"
export type { User, UserSpecialty, WeekDay, WorkScheduleDay } from "./types/user"
