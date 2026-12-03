import "server-only"

import { redirect } from "next/navigation"

import { LOGIN_PATH, SIGN_OUT_PATH } from "../constants"
import { ApiError } from "../utils/api-error"
import { apiRequest, apiRequestFile, type ApiMethod } from "./api-request"
import { getSessionToken } from "./session"

/**
 * Cliente da API em nome do usuário logado. TODA chamada de dados das telas do
 * painel deve passar por aqui: a proteção fica garantida pela própria chamada,
 * sem depender de cada página lembrar de checar a sessão.
 *
 * - Sem cookie de sessão → login.
 * - API recusa o token (401) → `/sair`, que confirma, apaga o cookie e avisa no login.
 * - Outros erros sobem como `ApiError` (403, 404, 409…) para a tela tratar.
 *
 * Lê cookies: em Server Components, chame dentro de um `<Suspense>`.
 *
 *   const clientes = await apiFetch<Cliente[]>("customers")
 *   await apiFetch("customers", { method: "POST", body: novoCliente })
 */
export async function apiFetch<T>(
  path: string,
  { method = "GET", body }: { method?: ApiMethod; body?: unknown } = {}
): Promise<T> {
  const accessToken = await getSessionToken()
  if (!accessToken) redirect(LOGIN_PATH)

  try {
    return await apiRequest<T>(method, path, { body, accessToken })
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) redirect(SIGN_OUT_PATH)
    throw error
  }
}

/**
 * Baixa um arquivo da API (ex.: o PDF do faturamento) em nome do usuário
 * logado, com as mesmas regras de sessão de `apiFetch`. Para usar num Route
 * Handler: o navegador não tem o token (cookie httpOnly), então o arquivo
 * passa pelo servidor do front.
 */
export async function apiFetchFile(path: string) {
  const accessToken = await getSessionToken()
  if (!accessToken) redirect(LOGIN_PATH)

  try {
    return await apiRequestFile(path, { accessToken })
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) redirect(SIGN_OUT_PATH)
    throw error
  }
}
