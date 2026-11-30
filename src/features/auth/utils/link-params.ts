type SearchParams = Record<string, string | string[] | undefined>

const TOKEN_PATTERN = /^[a-f0-9]{64}$/i
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function first(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value
}

/**
 * Lê `token` e `email` dos links de convite e de recuperação. Valores fora do
 * formato esperado são descartados (o token da API é um hex de 64 caracteres).
 */
export function readLinkParams(searchParams: SearchParams) {
  const token = first(searchParams.token)?.trim()
  const email = first(searchParams.email)?.trim()

  return {
    token: token && TOKEN_PATTERN.test(token) ? token.toLowerCase() : undefined,
    email: email && EMAIL_PATTERN.test(email) ? email : undefined,
  }
}
