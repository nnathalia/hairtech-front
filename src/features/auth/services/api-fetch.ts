import "server-only"

import { cacheLife, cacheTag, updateTag } from "next/cache"
import { redirect } from "next/navigation"

import { LOGIN_PATH, SIGN_OUT_PATH } from "../constants"
import { ApiError } from "../utils/api-error"
import { apiRequest, apiRequestFile, type ApiMethod } from "./api-request"
import { getSessionToken } from "./session"

/** Tag de todas as leituras em cache da API; `apiFetch` a invalida após qualquer alteração. */
const API_CACHE_TAG = "api"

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

  let data: T
  try {
    data = await apiRequest<T>(method, path, { body, accessToken })
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) redirect(SIGN_OUT_PATH)
    throw error
  }

  // Alterou dados: as leituras em cache (`apiFetchCached`) ficam velhas. O
  // `refresh()` das actions não revalida dados em cache, só a tela. Invalida
  // tudo de uma vez porque os dados se cruzam (ex.: uma especialidade aparece
  // em serviços e usuários; um agendamento muda o histórico do cliente).
  // Alterações só acontecem em Server Actions, únicas que aceitam `updateTag`.
  if (method !== "GET") updateTag(API_CACHE_TAG)
  return data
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

/** Resposta da API como valor: um erro lançado dentro do cache perderia a classe `ApiError`. */
type CachedResponse<T> =
  | { ok: true; data: T }
  | { ok: false; status: number; messages: string[]; body: unknown }

/**
 * Por quanto tempo o navegador reaproveita a resposta:
 * - `stable` (5 min): catálogos, cadastros, perfil. Entra no App Shell que os
 *   links pré-carregam, então a tela abre pronta.
 * - `short` (30 s, o mínimo para o pré-carregamento valer): dados que mudam
 *   ao longo do dia, como a agenda. Evita a espera ao ir e voltar, sem
 *   mostrar algo muito antigo.
 */
export type CacheFreshness = "stable" | "short"

function applyCacheLife(freshness: CacheFreshness) {
  if (freshness === "stable") cacheLife("minutes")
  // Só `stale` importa no cache privado; `expire` abaixo de 5 min tiraria o
  // dado do pré-carregamento.
  else cacheLife({ stale: 30 })
}

/**
 * Cache privado: fica só no navegador do usuário (nunca no servidor), na
 * memória do roteador, e some ao recarregar a página.
 */
async function cachedGet<T>(
  path: string,
  accessToken: string,
  freshness: CacheFreshness
): Promise<CachedResponse<T>> {
  "use cache: private"
  cacheTag(API_CACHE_TAG)

  try {
    const data = await apiRequest<T>("GET", path, { accessToken })
    applyCacheLife(freshness)
    return { ok: true, data }
  } catch (error) {
    if (!(error instanceof ApiError)) throw error
    // Erro não fica guardado: a próxima navegação tenta de novo.
    cacheLife("seconds")
    return { ok: false, status: error.status, messages: error.messages, body: error.body }
  }
}

/**
 * GET como `apiFetch`, mas com cache no navegador (ver `CacheFreshness`).
 * Notificações, auditoria, faturamento e horários livres devem seguir com
 * `apiFetch`: precisam estar sempre atualizados.
 *
 * Qualquer alteração feita por `apiFetch` invalida esse cache, então quem
 * salva vê a mudança na hora; outros usuários a veem quando o prazo vence.
 */
export async function apiFetchCached<T>(path: string, freshness: CacheFreshness = "stable"): Promise<T> {
  const accessToken = await getSessionToken()
  if (!accessToken) redirect(LOGIN_PATH)

  const response = await cachedGet<T>(path, accessToken, freshness)
  if (response.ok) return response.data
  if (response.status === 401) redirect(SIGN_OUT_PATH)
  throw new ApiError(response.status, response.messages, response.body)
}
