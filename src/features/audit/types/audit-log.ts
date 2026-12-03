import type { UserRole } from "@/features/auth"

/** Registro sobre o qual a ação foi feita, com o nome do momento da ação. */
export type AuditTarget = {
  /** `null` quando o registro não tem ID (ex.: turno padrão). Pode já ter sido excluído. */
  id: string | null
  /** `null` quando não se sabe (ex.: exclusões). */
  name: string | null
}

/** Registro da auditoria, como devolvido por `GET /audit-logs` (RF30). */
export type AuditLog = {
  id: string
  /** Dados do usuário no momento da ação (ficam mesmo se ele for editado ou excluído). */
  user: {
    /** `null` se o usuário foi excluído ou não existia (ex.: login com e-mail não cadastrado). */
    id: string | null
    name: string | null
    email: string | null
    role: UserRole | null
  }
  module: string
  action: string
  /**
   * Registro afetado (cliente, usuário, agendamento…; o `module` diz qual).
   * `null` quando a ação não é sobre um registro (ex.: login). Opcional só
   * enquanto houver API sem a coluna `target`: aí o campo nem vem.
   */
  target?: AuditTarget | null
  /** Texto legível; cita o registro pelo nome, sem o ID (que vem em `target`). */
  description: string
  /** ISO 8601, UTC. */
  createdAt: string
}

export type AuditLogPage = {
  data: AuditLog[]
  meta: { page: number; limit: number; total: number; totalPages: number }
}

/** Filtros da tela 31, lidos da URL. Datas no formato AAAA-MM-DD; "ALL" = sem filtro. */
export type AuditFilters = {
  module: string
  userId: string
  role: UserRole | "ALL"
  action: string
  /** Só as ações sobre este registro (UUID): o histórico de um cliente, usuário… */
  targetId: string
  dateFrom: string
  dateTo: string
  page: number
}

/** Opção do filtro "Usuário". */
export type AuditUserOption = { id: string; name: string }
