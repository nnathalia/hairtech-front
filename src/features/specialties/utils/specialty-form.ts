import type {
  Specialty,
  SpecialtyFormErrors,
  SpecialtyFormField,
  SpecialtyFormValues,
} from "../types/specialty"

/**
 * Regras do cadastro de especialidade, iguais às da API (hairtech-back:
 * create-specialty.dto, is-catalog-name). Validar aqui só adianta o aviso; a
 * API valida de novo, inclusive o nome repetido (409).
 */
export const NAME_MIN_LENGTH = 2
export const NAME_MAX_LENGTH = 80
export const DESCRIPTION_MAX_LENGTH = 255

/** Letras, números, espaços e & / - + . , ( ) ’ — com ao menos uma letra. */
const NAME_PATTERN = /^(?=.*\p{L})[\p{L}\p{M}\p{N} '’.,&/()+-]+$/u

/** Como a API: acentos normalizados (NFC), sem espaços nas pontas nem repetidos. */
export function normalizeName(name: string) {
  return name.normalize("NFC").trim().replace(/\s+/g, " ")
}

export function validateName(rawName: string): string | undefined {
  const name = normalizeName(rawName)
  if (!name) return "Informe o nome da especialidade."
  if (name.length < NAME_MIN_LENGTH) return `O nome deve ter pelo menos ${NAME_MIN_LENGTH} caracteres.`
  if (name.length > NAME_MAX_LENGTH) return `O nome deve ter no máximo ${NAME_MAX_LENGTH} caracteres.`
  if (!NAME_PATTERN.test(name)) return "Use letras, números, espaços e os símbolos & / - + . , ( )."
  return undefined
}

export function validateDescription(description: string): string | undefined {
  if (description.trim().length > DESCRIPTION_MAX_LENGTH) {
    return `A descrição deve ter no máximo ${DESCRIPTION_MAX_LENGTH} caracteres.`
  }
  return undefined
}

export function validateSpecialtyForm(values: SpecialtyFormValues): SpecialtyFormErrors {
  const errors: SpecialtyFormErrors = {
    name: validateName(values.name),
    description: validateDescription(values.description),
  }
  return Object.fromEntries(
    Object.entries(errors).filter(([, message]) => message !== undefined)
  ) as SpecialtyFormErrors
}

export function hasErrors(errors: SpecialtyFormErrors) {
  return Object.keys(errors).length > 0
}

/** Valores iniciais: vazio no cadastro; os dados da especialidade na edição. */
export function initialSpecialtyValues(specialty: Specialty | null): SpecialtyFormValues {
  return { name: specialty?.name ?? "", description: specialty?.description ?? "" }
}

/** Corpo do POST /specialties. A descrição vazia não vai. */
export type SpecialtyCreatePayload = { name: string; description?: string }

/** Corpo do PATCH /specialties/:id: só o que mudou; `null` apaga a descrição. */
export type SpecialtyUpdatePayload = { name?: string; description?: string | null }

export function buildSpecialtyCreate(values: SpecialtyFormValues): SpecialtyCreatePayload {
  const payload: SpecialtyCreatePayload = { name: normalizeName(values.name) }
  const description = values.description.trim()
  if (description) payload.description = description
  return payload
}

export function buildSpecialtyUpdate(
  values: SpecialtyFormValues,
  original: SpecialtyFormValues
): SpecialtyUpdatePayload {
  const payload: SpecialtyUpdatePayload = {}
  const name = normalizeName(values.name)
  const description = values.description.trim()

  if (name !== normalizeName(original.name)) payload.name = name
  if (description !== original.description.trim()) payload.description = description || null
  return payload
}

/** Associa uma mensagem de validação da API (400 ou 409 de nome repetido) ao campo. */
export function fieldForApiMessage(message: string): SpecialtyFormField | undefined {
  const text = message.toLowerCase()
  if (text.includes("descrição")) return "description"
  if (/\bnome\b/.test(text)) return "name"
  return undefined
}

export function fieldErrorsFromApi(messages: string[]): SpecialtyFormErrors {
  const errors: SpecialtyFormErrors = {}
  for (const message of messages) {
    const field = fieldForApiMessage(message)
    if (field) errors[field] ??= message
  }
  return errors
}

/** Checagem de formato dos valores recebidos pela Server Action (vêm do navegador). */
export function isSpecialtyFormValues(value: unknown): value is SpecialtyFormValues {
  if (!value || typeof value !== "object") return false
  const v = value as Record<string, unknown>
  return typeof v.name === "string" && typeof v.description === "string"
}
