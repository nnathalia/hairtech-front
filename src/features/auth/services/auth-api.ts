import "server-only"

import type { AuthUser, ForgotPasswordResponse, LoginResponse } from "../types/auth"
import { ApiError, parseApiErrorMessages } from "../utils/api-error"

/**
 * Chamadas aos endpoints `/auth/*` da API HairTech.
 * Rodam apenas no servidor (Server Actions e Server Components): a URL da API
 * vem de `API_URL` e o token nunca é exposto ao JavaScript do navegador.
 */
function apiUrl(path: string) {
  const base = process.env.API_URL
  if (!base) throw new Error("A variável de ambiente API_URL não está definida.")
  return new URL(path, base.endsWith("/") ? base : `${base}/`).toString()
}

async function request<T>(
  method: "GET" | "POST",
  path: string,
  { body, accessToken }: { body?: unknown; accessToken?: string } = {}
): Promise<T> {
  const response = await fetch(apiUrl(path), {
    method,
    headers: {
      Accept: "application/json",
      ...(body !== undefined ? { "Content-Type": "application/json" } : {}),
      ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
    },
    body: body !== undefined ? JSON.stringify(body) : undefined,
    cache: "no-store",
  })

  const text = await response.text()
  const data: unknown = text ? JSON.parse(text) : undefined

  if (!response.ok) {
    throw new ApiError(response.status, parseApiErrorMessages(data))
  }
  return data as T
}

export function login(input: { email: string; password: string }) {
  return request<LoginResponse>("POST", "auth/login", { body: input })
}

export function requestPasswordReset(input: { email: string }) {
  return request<ForgotPasswordResponse>("POST", "auth/forgot-password", { body: input })
}

/** Define a senha a partir do link de convite (primeiro acesso). */
export function completeFirstAccess(input: { token: string; password: string }) {
  return request<void>("POST", "auth/first-access", { body: input })
}

/** Redefine a senha a partir do link de recuperação. */
export function resetPassword(input: { token: string; password: string }) {
  return request<void>("POST", "auth/reset-password", { body: input })
}

/** Usuário dono do token. 401 se o token estiver ausente, expirado ou encerrado. */
export function getMe(accessToken: string) {
  return request<AuthUser>("GET", "auth/me", { accessToken })
}

/** Encerra apenas a sessão deste token (outros dispositivos continuam logados). */
export function logout(accessToken: string) {
  return request<void>("POST", "auth/logout", { accessToken })
}
