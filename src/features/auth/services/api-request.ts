import "server-only"

import { ApiError, parseApiErrorMessages } from "../utils/api-error"

export type ApiMethod = "GET" | "POST" | "PATCH" | "PUT" | "DELETE"

function apiUrl(path: string) {
  const base = process.env.API_URL
  if (!base) throw new Error("A variável de ambiente API_URL não está definida.")
  return new URL(path, base.endsWith("/") ? base : `${base}/`).toString()
}

/**
 * Requisição JSON à API HairTech, apenas no servidor (a URL vem de `API_URL`).
 * Lança `ApiError` em respostas fora de 2xx. Não sabe nada de sessão: para
 * chamadas em nome do usuário logado, use `apiFetch`.
 */
export async function apiRequest<T>(
  method: ApiMethod,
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
    throw new ApiError(response.status, parseApiErrorMessages(data), data)
  }
  return data as T
}
