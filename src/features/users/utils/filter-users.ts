import type { RoleFilter, StatusFilter, User } from "../types/user"

export type UserFilters = {
  search: string
  role: RoleFilter
  status: StatusFilter
}

/** Remove acentos e caixa para a busca ("olivia" encontra "Olívia"). */
function normalize(text: string) {
  return text.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase().trim()
}

/** Busca por nome ou e-mail e filtra por perfil e status. */
export function filterUsers(users: User[], { search, role, status }: UserFilters): User[] {
  const term = normalize(search)

  return users.filter((user) => {
    if (role !== "ALL" && user.role !== role) return false
    if (status === "ACTIVE" && !user.active) return false
    if (status === "INACTIVE" && user.active) return false
    if (!term) return true
    return normalize(user.name).includes(term) || normalize(user.email).includes(term)
  })
}

/** "7 ativos · 8 no total" — sempre sobre a lista completa, não a filtrada. */
export function countActive(users: User[]) {
  return users.filter((user) => user.active).length
}
