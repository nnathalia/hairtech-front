// API pública da feature de usuários (RF05 / RF06).
// Outras partes da aplicação devem importar apenas daqui.
export { AccessDeniedDialog } from "./components/access-denied-dialog"
export { NewUserButton, UserDialogProvider } from "./components/user-dialog-context"
export { AdminOnly, UsersSection, UsersSectionSkeleton } from "./components/users-section"
export type { User } from "./types/user"
