/**
 * Erro de uma chamada à API HairTech. A API (NestJS) responde
 * `{ statusCode, message, error }`, onde `message` pode ser uma string ou,
 * em erros de validação, uma lista de strings.
 */
export class ApiError extends Error {
  readonly status: number
  readonly messages: string[]

  constructor(status: number, messages: string[]) {
    super(messages[0] ?? `Erro ${status}`)
    this.name = "ApiError"
    this.status = status
    this.messages = messages
  }
}

export function parseApiErrorMessages(body: unknown): string[] {
  if (!body || typeof body !== "object" || !("message" in body)) return []
  const { message } = body as { message: unknown }
  if (typeof message === "string") return [message]
  if (Array.isArray(message)) return message.filter((m): m is string => typeof m === "string")
  return []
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
