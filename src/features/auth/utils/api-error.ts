/**
 * Erro de uma chamada à API HairTech. A API (NestJS) responde
 * `{ statusCode, message, error }`, onde `message` pode ser uma string ou,
 * em erros de validação, uma lista de strings.
 */
export class ApiError extends Error {
  readonly status: number
  readonly messages: string[]
  /** Corpo da resposta, para erros com campos extras (ex.: `appointments` de um 409). */
  readonly body: unknown

  constructor(status: number, messages: string[], body?: unknown) {
    super(messages[0] ?? `Erro ${status}`)
    this.name = "ApiError"
    this.status = status
    this.messages = messages
    this.body = body
  }
}

export function parseApiErrorMessages(body: unknown): string[] {
  if (!body || typeof body !== "object" || !("message" in body)) return []
  const { message } = body as { message: unknown }
  if (typeof message === "string") return [message]
  if (Array.isArray(message)) return message.filter((m): m is string => typeof m === "string")
  return []
}

/**
 * A API responde 401 tanto para sessão encerrada quanto para conta desativada;
 * só a mensagem diferencia (jwt-auth.guard.ts). Se o texto mudar no backend,
 * o caso volta a ser tratado como sessão expirada, sem quebrar nada.
 */
const INACTIVE_ACCOUNT_MESSAGE = "Usuário não encontrado ou inativo"

export function isInactiveAccountError(error: unknown) {
  return (
    error instanceof ApiError &&
    error.status === 401 &&
    error.messages.some((message) => message.includes(INACTIVE_ACCOUNT_MESSAGE))
  )
}

export const NETWORK_ERROR_MESSAGE =
  "Não foi possível conectar ao servidor. Tente novamente em instantes."

export const GENERIC_ERROR_MESSAGE = "Algo deu errado. Tente novamente."

const TOO_MANY_REQUESTS_MESSAGE =
  "Muitas tentativas em pouco tempo. Aguarde um minuto e tente novamente."

/**
 * Converte um erro da API em mensagem para o usuário. `overrides` substitui a
 * mensagem por status; sem override, usa a mensagem da API quando ela está em
 * português (as do throttler vêm em inglês).
 */
export function toUserMessage(
  error: unknown,
  overrides: Partial<Record<number, string>> = {}
): string {
  if (!(error instanceof ApiError)) return NETWORK_ERROR_MESSAGE

  const override = overrides[error.status]
  if (override) return override

  const [first] = error.messages
  if (error.status === 429) {
    return first && !first.startsWith("ThrottlerException") ? first : TOO_MANY_REQUESTS_MESSAGE
  }
  if (error.status >= 500 || !first) return GENERIC_ERROR_MESSAGE
  return first
}
