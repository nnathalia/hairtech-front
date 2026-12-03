import type { UserRole } from "@/features/auth/types/auth"

/**
 * Administrador e Recepcionista cadastram, editam e excluem clientes; o
 * Profissional só consulta os clientes dos próprios agendamentos (RN07).
 * Esconder os botões é conveniência: a API confere de novo.
 */
export function canManageCustomers(role: UserRole) {
  return role === "ADMIN" || role === "RECEPTIONIST"
}
