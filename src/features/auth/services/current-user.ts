import "server-only"

import { cache } from "react"
import { redirect } from "next/navigation"

import { LOGIN_PATH, SIGN_OUT_PATH } from "../constants"
import type { AuthUser } from "../types/auth"
import { ApiError } from "../utils/api-error"
import * as authApi from "./auth-api"
import { getSessionToken } from "./session"

export type CurrentUser = Pick<AuthUser, "id" | "name" | "email" | "role">

/**
 * Verificação real da sessão (Data Access Layer): valida o token na API.
 * - Sem cookie → login.
 * - Token recusado (401: expirado, logout em outro lugar, senha redefinida)
 *   → `/sair`, que apaga o cookie e volta ao login. Não dá para apagar cookie
 *   durante a renderização, por isso o desvio pelo route handler.
 *
 * Lê cookies, então quem chama precisa estar dentro de um `<Suspense>`.
 * Memoizado por requisição com `cache`.
 */
export const getCurrentUser = cache(async (): Promise<CurrentUser> => {
  const token = await getSessionToken()
  if (!token) redirect(LOGIN_PATH)

  let user: AuthUser
  try {
    user = await authApi.getMe(token)
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) redirect(SIGN_OUT_PATH)
    throw error
  }

  // Devolve só o necessário para a interface.
  return { id: user.id, name: user.name, email: user.email, role: user.role }
})
