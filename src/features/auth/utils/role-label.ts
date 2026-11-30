import type { UserRole } from "../types/auth"

const ROLE_LABELS: Record<UserRole, string> = {
  ADMIN: "Administrador",
  RECEPTIONIST: "Recepcionista",
  PROFESSIONAL: "Profissional",
}

export function getRoleLabel(role: UserRole) {
  return ROLE_LABELS[role] ?? role
}
