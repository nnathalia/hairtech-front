import "server-only"

import { ApiError, parseApiErrorMessages } from "../utils/api-error"

export type ApiMethod = "GET" | "POST" | "PATCH" | "PUT" | "DELETE"

function apiUrl(path: string) {
  const base = process.env.API_URL
  if (!base) throw new Error("A variável de ambiente API_URL não está definida.")
  return new URL(path, base.endsWith("/") ? base : `${base}/`).toString()
}

/** Arquivo devolvido pela API (ex.: PDF), com os cabeçalhos para repassar ao navegador. */
export type ApiFile = {
  body: ArrayBuffer
  contentType: string
  /** `Content-Disposition` da API (nome do arquivo), quando vier. */
  contentDisposition: string | null
}

/**
 * GET de um arquivo da API HairTech, apenas no servidor. Os erros vêm em JSON,
 * como nas demais rotas, e sobem como `ApiError`.
 */
export async function apiRequestFile(path: string, { accessToken }: { accessToken?: string } = {}): Promise<ApiFile> {
  const response = await fetch(apiUrl(path), {
    headers: accessToken ? { Authorization: `Bearer ${accessToken}` } : {},
    cache: "no-store",
  })

  if (!response.ok) {
    const text = await response.text()
    let data: unknown
    try {
      data = text ? JSON.parse(text) : undefined
    } catch {
      data = undefined
    }
    throw new ApiError(response.status, parseApiErrorMessages(data), data)
  }

  return {
    body: await response.arrayBuffer(),
    contentType: response.headers.get("Content-Type") ?? "application/octet-stream",
    contentDisposition: response.headers.get("Content-Disposition"),
  }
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
