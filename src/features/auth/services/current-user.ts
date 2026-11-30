import "server-only"

import { cache } from "react"

import type { AuthUser } from "../types/auth"
import { apiFetch } from "./api-fetch"

export type CurrentUser = Pick<AuthUser, "id" | "name" | "email" | "role">

/**
 * Usuário logado, validado na API (`GET /auth/me`) pelo `apiFetch`: sem
 * sessão vai para o login; token recusado passa por `/sair`.
 *
 * Lê cookies, então quem chama precisa estar dentro de um `<Suspense>`.
 * Memoizado por requisição com `cache`.
 */
export const getCurrentUser = cache(async (): Promise<CurrentUser> => {
  const user = await apiFetch<AuthUser>("auth/me")

  // Devolve só o necessário para a interface.
  return { id: user.id, name: user.name, email: user.email, role: user.role }
})
