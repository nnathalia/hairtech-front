import "server-only"

import type { AuthUser, ForgotPasswordResponse, LoginResponse } from "../types/auth"
import { apiRequest } from "./api-request"

/**
 * Chamadas aos endpoints `/auth/*` da API HairTech.
 * Rodam apenas no servidor; o token nunca é exposto ao JavaScript do navegador.
 */
export function login(input: { email: string; password: string }) {
  return apiRequest<LoginResponse>("POST", "auth/login", { body: input })
}

export function requestPasswordReset(input: { email: string }) {
  return apiRequest<ForgotPasswordResponse>("POST", "auth/forgot-password", { body: input })
}

/** Define a senha a partir do link de convite (primeiro acesso). */
export function completeFirstAccess(input: { token: string; password: string }) {
  return apiRequest<void>("POST", "auth/first-access", { body: input })
}

/** Redefine a senha a partir do link de recuperação. */
export function resetPassword(input: { token: string; password: string }) {
  return apiRequest<void>("POST", "auth/reset-password", { body: input })
}

/** Usuário dono do token. 401 se o token estiver ausente, expirado, encerrado ou inativo. */
export function getMe(accessToken: string) {
  return apiRequest<AuthUser>("GET", "auth/me", { accessToken })
}

/** Encerra apenas a sessão deste token (outros dispositivos continuam logados). */
export function logout(accessToken: string) {
  return apiRequest<void>("POST", "auth/logout", { accessToken })
}
