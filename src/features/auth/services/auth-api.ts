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

/** Corpo de `first-access` e `reset-password`: a API exige a confirmação da senha. */
type SetPasswordInput = { token: string; password: string; confirmPassword: string }

/** Define a senha a partir do link de convite (primeiro acesso). */
export function completeFirstAccess(input: SetPasswordInput) {
  return apiRequest<void>("POST", "auth/first-access", { body: input })
}

/** Redefine a senha a partir do link de recuperação. */
export function resetPassword(input: SetPasswordInput) {
  return apiRequest<void>("POST", "auth/reset-password", { body: input })
}

/**
 * RF32 — O usuário logado troca a própria senha. A API devolve um novo token
 * para esta sessão (o antigo deixa de valer) e encerra as outras sessões.
 * Senha atual incorreta responde 400, não 401.
 */
export function changePassword(
  accessToken: string,
  input: { currentPassword: string; newPassword: string; confirmNewPassword: string }
) {
  return apiRequest<{ accessToken: string; expiresIn: number }>("POST", "auth/change-password", {
    body: input,
    accessToken,
  })
}

/** Usuário dono do token. 401 se o token estiver ausente, expirado, encerrado ou inativo. */
export function getMe(accessToken: string) {
  return apiRequest<AuthUser>("GET", "auth/me", { accessToken })
}

/** Encerra apenas a sessão deste token (outros dispositivos continuam logados). */
export function logout(accessToken: string) {
  return apiRequest<void>("POST", "auth/logout", { accessToken })
}
