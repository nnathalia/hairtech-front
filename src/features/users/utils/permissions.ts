import type { UserRole } from "@/features/auth/types/auth"

/** Uma funcionalidade da matriz e os perfis que podem usá-la. */
export type Permission = { label: string; roles: readonly UserRole[] }

export const ROLES_IN_ORDER: readonly UserRole[] = ["ADMIN", "RECEPTIONIST", "PROFESSIONAL"]

const ALL: readonly UserRole[] = ROLES_IN_ORDER
const ADMIN: readonly UserRole[] = ["ADMIN"]
const STAFF: readonly UserRole[] = ["ADMIN", "RECEPTIONIST"]

/**
 * Tela 07 · Matriz de permissões (RF07). É só informativa: quem decide é a
 * API, que confere o perfil a cada requisição (hairtech-back: @Roles nos
 * controllers). Se uma regra mudar lá, atualize aqui.
 */
export const PERMISSIONS: readonly Permission[] = [
  { label: "Agenda própria", roles: ["PROFESSIONAL"] },
  { label: "Agenda de todos os profissionais", roles: STAFF },
  { label: "Criar, editar e reagendar agendamentos", roles: STAFF },
  { label: "Confirmar e cancelar agendamentos", roles: STAFF },
  { label: "Iniciar, concluir e registrar não comparecimento", roles: ALL },
  { label: "Consultar horários disponíveis", roles: STAFF },
  { label: "Cadastrar e editar clientes", roles: STAFF },
  { label: "Consultar clientes", roles: ALL },
  { label: "Excluir clientes sem vínculo", roles: STAFF },
  { label: "Histórico de atendimentos do cliente", roles: ALL },
  { label: "Serviços, categorias e especialidades", roles: ADMIN },
  { label: "Especialidades do profissional", roles: ADMIN },
  { label: "Cadastrar e editar usuários", roles: ADMIN },
  { label: "Inativar e reativar usuários", roles: ADMIN },
  { label: "Dias autorizados e turno padrão", roles: ADMIN },
  { label: "Configurar a própria jornada", roles: ["PROFESSIONAL"] },
  // Admin e Recepcionista: de todos (a Recepcionista, para agendar); Profissional: só a própria (RF17).
  { label: "Consultar a jornada dos profissionais", roles: ALL },
  { label: "Faturamento e relatório", roles: ADMIN },
  { label: "Trilha de auditoria", roles: ADMIN },
]

/** Resumo de cada perfil nos cards ao lado da matriz. */
export const ROLE_SUMMARIES: Record<UserRole, string> = {
  ADMIN: "Acesso total: gestão de profissionais, serviços, jornadas, agenda de toda a equipe e faturamento.",
  RECEPTIONIST:
    "Atendimento e agenda: cadastra clientes e gerencia agendamentos de toda a equipe. Não acessa catálogo, faturamento nem auditoria.",
  PROFESSIONAL:
    "Acesso restrito à própria agenda e ao histórico dos seus clientes. Não vê faturamento nem cadastros administrativos.",
}

/** Usuários ativos por perfil (inativos não acessam o sistema). */
export function countActiveByRole(users: readonly { role: UserRole; active: boolean }[]) {
  const counts: Record<UserRole, number> = { ADMIN: 0, RECEPTIONIST: 0, PROFESSIONAL: 0 }
  for (const user of users) if (user.active) counts[user.role] += 1
  return counts
}
