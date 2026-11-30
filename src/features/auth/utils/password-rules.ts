/**
 * Política de senha — espelha `password-policy.ts` da API (RF03 / RF04):
 * mínimo de 8 caracteres, maiúscula, minúscula e número obrigatórios;
 * caractere especial apenas recomendado; máximo de 72 bytes (limite do bcrypt).
 */
export type PasswordRule = {
  id: "length" | "case" | "number" | "special"
  label: string
  /** Regras recomendadas não bloqueiam o envio. */
  required: boolean
  test: (password: string) => boolean
}

export const PASSWORD_MIN_LENGTH = 8
export const PASSWORD_MAX_BYTES = 72

export const PASSWORD_RULES: readonly PasswordRule[] = [
  {
    id: "length",
    label: `Mínimo de ${PASSWORD_MIN_LENGTH} caracteres`,
    required: true,
    test: (password) => [...password].length >= PASSWORD_MIN_LENGTH,
  },
  {
    id: "case",
    label: "Letra maiúscula e minúscula",
    required: true,
    test: (password) => /\p{Lu}/u.test(password) && /\p{Ll}/u.test(password),
  },
  {
    id: "number",
    label: "Pelo menos um número",
    required: true,
    test: (password) => /\d/.test(password),
  },
  {
    id: "special",
    label: "Um caractere especial (recomendado)",
    required: false,
    test: (password) => /[^\p{L}\p{N}\s]/u.test(password),
  },
]

export function evaluatePassword(password: string) {
  return PASSWORD_RULES.map((rule) => ({ ...rule, met: rule.test(password) }))
}

/** Retorna a mensagem do primeiro problema que impede o envio, ou `null` se a senha é aceita. */
export function validatePassword(password: string): string | null {
  const failed = PASSWORD_RULES.find((rule) => rule.required && !rule.test(password))
  if (failed) return "A senha não atende aos requisitos mínimos."
  if (new TextEncoder().encode(password).length > PASSWORD_MAX_BYTES) {
    return "A senha é longa demais."
  }
  if (/\p{Extended_Pictographic}/u.test(password)) {
    return "A senha não pode conter emojis."
  }
  return null
}
