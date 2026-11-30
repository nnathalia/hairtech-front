import "server-only"

import type { ForgotPasswordResponse, LoginResponse } from "../types/auth"
import { ApiError, parseApiErrorMessages } from "../utils/api-error"

/**
 * Chamadas aos endpoints `/auth/*` da API HairTech.
 * Rodam apenas no servidor (Server Actions): a URL da API vem de `API_URL`
 * e o token nunca é exposto ao JavaScript do navegador.
 */
function apiUrl(path: string) {
  const base = process.env.API_URL
  if (!base) throw new Error("A variável de ambiente API_URL não está definida.")
  return new URL(path, base.endsWith("/") ? base : `${base}/`).toString()
}

async function post<T>(path: string, body: unknown): Promise<T> {
  const response = await fetch(apiUrl(path), {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify(body),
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
  return post<LoginResponse>("auth/login", input)
}

export function requestPasswordReset(input: { email: string }) {
  return post<ForgotPasswordResponse>("auth/forgot-password", input)
}

/** Define a senha a partir do link de convite (primeiro acesso). */
export function completeFirstAccess(input: { token: string; password: string }) {
  return post<void>("auth/first-access", input)
}

/** Redefine a senha a partir do link de recuperação. */
export function resetPassword(input: { token: string; password: string }) {
  return post<void>("auth/reset-password", input)
}