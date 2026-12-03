import type { UserRole } from "@/features/auth/types/auth"

import {
  WEEK_DAYS,
  type UserFormErrors,
  type UserFormField,
  type UserFormValues,
  type WeekDay,
} from "../types/user"

/**
 * Regras do cadastro de usuário, iguais às da API (hairtech-back:
 * is-person-name / is-valid-email / professional-input.dto). Validar aqui só
 * adianta o aviso; a API valida de novo.
 */
export const NAME_MIN_LENGTH = 2
export const NAME_MAX_LENGTH = 120
export const EMAIL_MAX_LENGTH = 160

const NAME_PATTERN = /^[\p{L}\p{M}]+(?:[ '’.-]+[\p{L}\p{M}]+)*\.?$/u
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export const WEEK_DAY_SHORT_LABELS: Record<WeekDay, string> = {
  MONDAY: "Seg",
  TUESDAY: "Ter",
  WEDNESDAY: "Qua",
  THURSDAY: "Qui",
  FRIDAY: "Sex",
  SATURDAY: "Sáb",
  SUNDAY: "Dom",
}

/** Espaços nas pontas e repetidos são removidos antes de validar e salvar. */
export function normalizeName(name: string) {
  return name.trim().replace(/\s+/g, " ")
}

export function normalizeEmail(email: string) {
  return email.trim().toLowerCase()
}

export function validateName(rawName: string): string | undefined {
  const name = normalizeName(rawName)
  if (!name) return "Informe o nome completo."
  if (name.length < NAME_MIN_LENGTH) return `O nome deve ter pelo menos ${NAME_MIN_LENGTH} caracteres.`
  if (name.length > NAME_MAX_LENGTH) return `O nome deve ter no máximo ${NAME_MAX_LENGTH} caracteres.`
  if (!NAME_PATTERN.test(name)) return "Use apenas letras, espaços, hífen, apóstrofo e ponto."
  return undefined
}

export function isValidEmail(rawEmail: string) {
  const email = normalizeEmail(rawEmail)
  return email.length <= EMAIL_MAX_LENGTH && EMAIL_PATTERN.test(email)
}

export function validateEmail(rawEmail: string): string | undefined {
  const email = normalizeEmail(rawEmail)
  if (!email) return "Informe o e-mail."
  if (email.length > EMAIL_MAX_LENGTH) return `O e-mail deve ter no máximo ${EMAIL_MAX_LENGTH} caracteres.`
  if (!EMAIL_PATTERN.test(email)) return "Informe um e-mail válido."
  return undefined
}

/** Etapa 1 · Usuário e acesso. */
export function validateUserStep(values: UserFormValues): UserFormErrors {
  const errors: UserFormErrors = {
    name: validateName(values.name),
    email: validateEmail(values.email),
    role: values.role ? undefined : "Selecione o perfil de acesso.",
  }
  return compact(errors)
}

/**
 * Etapa 2 · Profissional (só para o perfil Profissional). Os dias novos seguem
 * o turno padrão do estabelecimento; as faixas próprias ficam em Minha Jornada.
 */
export function validateProfessionalStep(values: UserFormValues): UserFormErrors {
  const errors: UserFormErrors = {
    specialtyIds: values.specialtyIds.length > 0 ? undefined : "Selecione ao menos uma especialidade.",
    workDays: values.workDays.length > 0 ? undefined : "Selecione ao menos um dia de atendimento.",
  }
  return compact(errors)
}

export function validateUserForm(values: UserFormValues): UserFormErrors {
  const userErrors = validateUserStep(values)
  if (values.role !== "PROFESSIONAL") return userErrors
  return { ...userErrors, ...validateProfessionalStep(values) }
}

/** Corpo do PATCH /users/:id: só o que mudou. */
export type UserUpdatePayload = {
  name?: string
  email?: string
  role?: UserRole
  professional?: { specialtyIds?: string[]; workDays?: WeekDay[] }
}

/**
 * Monta a edição com apenas os campos alterados. Ao trocar o perfil para
 * Profissional, especialidades e dias vão sempre: a API os exige de quem nunca
 * foi profissional e, para quem já foi, eles substituem o perfil anterior.
 */
export function buildUserUpdate(values: UserFormValues, original: UserFormValues): UserUpdatePayload {
  const input: UserUpdatePayload = {}
  const name = normalizeName(values.name)
  const email = normalizeEmail(values.email)
  if (name !== normalizeName(original.name)) input.name = name
  if (email !== normalizeEmail(original.email)) input.email = email

  const roleChanged = values.role !== null && values.role !== original.role
  if (roleChanged) input.role = values.role ?? undefined

  if (values.role === "PROFESSIONAL") {
    const professional: NonNullable<UserUpdatePayload["professional"]> = {}
    if (roleChanged || !sameItems(values.specialtyIds, original.specialtyIds)) {
      professional.specialtyIds = values.specialtyIds
    }
    if (roleChanged || !sameItems(values.workDays, original.workDays)) {
      professional.workDays = values.workDays
    }
    if (Object.keys(professional).length > 0) input.professional = professional
  }
  return input
}

/**
 * Associa uma mensagem de validação da API ao campo do formulário. Mensagens
 * do turno padrão ("…sem turno padrão configurado") não são de um campo do
 * formulário e ficam no aviso geral.
 */
export function fieldForApiMessage(message: string): UserFormField | undefined {
  const text = message.toLowerCase()
  if (text.includes("turno")) return undefined
  if (text.includes("especialidade")) return "specialtyIds"
  if (/\bdias? (de atendimento|da semana)\b/.test(text)) return "workDays"
  if (/\bnome\b/.test(text)) return "name"
  if (text.includes("e-mail")) return "email"
  return undefined
}

export function fieldErrorsFromApi(messages: string[]): UserFormErrors {
  const errors: UserFormErrors = {}
  for (const message of messages) {
    const field = fieldForApiMessage(message)
    if (field) errors[field] ??= message
  }
  return errors
}

/** Checagem de formato dos valores recebidos pela Server Action (vêm do navegador). */
export function isUserFormValues(value: unknown): value is UserFormValues {
  if (!value || typeof value !== "object") return false
  const v = value as Record<string, unknown>
  const isStringArray = (item: unknown) => Array.isArray(item) && item.every((x) => typeof x === "string")
  return (
    typeof v.name === "string" &&
    typeof v.email === "string" &&
    (v.role === null || v.role === "ADMIN" || v.role === "RECEPTIONIST" || v.role === "PROFESSIONAL") &&
    isStringArray(v.specialtyIds) &&
    isStringArray(v.workDays) &&
    (v.workDays as string[]).every((day) => (WEEK_DAYS as readonly string[]).includes(day))
  )
}

export function hasErrors(errors: UserFormErrors) {
  return Object.keys(errors).length > 0
}

function compact(errors: UserFormErrors): UserFormErrors {
  return Object.fromEntries(
    Object.entries(errors).filter(([, message]) => message !== undefined)
  ) as UserFormErrors
}

/** Mesma lista, sem considerar a ordem. */
export function sameItems<T>(a: readonly T[], b: readonly T[]) {
  return a.length === b.length && a.every((item) => b.includes(item))
}
