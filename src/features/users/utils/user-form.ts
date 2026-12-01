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

/** Dias marcados agora que não estavam no cadastro original. */
export function addedWorkDays(values: UserFormValues, original?: UserFormValues): WeekDay[] {
  if (!original) return values.workDays
  return values.workDays.filter((day) => !original.workDays.includes(day))
}

/**
 * O turno padrão é obrigatório no cadastro e, na edição, sempre que entra um
 * dia novo: é com ele que a API monta o horário desses dias.
 */
export function requiresDefaultShift(values: UserFormValues, original?: UserFormValues) {
  if (!original) return true
  return addedWorkDays(values, original).length > 0
}

/** Etapa 2 · Profissional (só para o perfil Profissional). `original` na edição. */
export function validateProfessionalStep(
  values: UserFormValues,
  original?: UserFormValues
): UserFormErrors {
  const shiftMissing = requiresDefaultShift(values, original) && !values.defaultShiftId
  const errors: UserFormErrors = {
    specialtyIds: values.specialtyIds.length > 0 ? undefined : "Selecione ao menos uma especialidade.",
    workDays: values.workDays.length > 0 ? undefined : "Selecione ao menos um dia de atendimento.",
    defaultShiftId: shiftMissing ? "Selecione o turno padrão." : undefined,
  }
  return compact(errors)
}

export function validateUserForm(values: UserFormValues, original?: UserFormValues): UserFormErrors {
  const userErrors = validateUserStep(values)
  if (values.role !== "PROFESSIONAL") return userErrors
  return { ...userErrors, ...validateProfessionalStep(values, original) }
}

/** Corpo do PATCH /users/:id: só o que mudou. */
export type UserUpdatePayload = {
  name?: string
  email?: string
  professional?: { specialtyIds?: string[]; workDays?: WeekDay[]; defaultShiftId?: string }
}

/**
 * Monta a edição com apenas os campos alterados. O turno vai junto quando
 * muda e também quando entra um dia novo: sem ele a API recusa (400) se
 * nenhum dos dias mantidos usa turno padrão.
 */
export function buildUserUpdate(values: UserFormValues, original: UserFormValues): UserUpdatePayload {
  const input: UserUpdatePayload = {}
  const name = normalizeName(values.name)
  const email = normalizeEmail(values.email)
  if (name !== normalizeName(original.name)) input.name = name
  if (email !== normalizeEmail(original.email)) input.email = email

  if (values.role === "PROFESSIONAL") {
    const professional: NonNullable<UserUpdatePayload["professional"]> = {}
    if (!sameItems(values.specialtyIds, original.specialtyIds)) professional.specialtyIds = values.specialtyIds
    if (!sameItems(values.workDays, original.workDays)) professional.workDays = values.workDays

    const shiftChanged = values.defaultShiftId !== original.defaultShiftId
    if (values.defaultShiftId && (shiftChanged || requiresDefaultShift(values, original))) {
      professional.defaultShiftId = values.defaultShiftId
    }
    if (Object.keys(professional).length > 0) input.professional = professional
  }
  return input
}

/**
 * Associa uma mensagem de validação da API ao campo do formulário, na ordem
 * de prioridade abaixo ("Informe o turno padrão … para os novos dias" é do
 * turno). Quando a própria API não sabe qual dos dois falhou ("especialidades
 * ou o turno padrão … não existem"), a mensagem fica no aviso geral.
 */
export function fieldForApiMessage(message: string): UserFormField | undefined {
  const text = message.toLowerCase()
  const shift = text.includes("turno")
  const specialty = text.includes("especialidade")
  if (shift && specialty) return undefined
  if (shift) return "defaultShiftId"
  if (specialty) return "specialtyIds"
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
    (v.workDays as string[]).every((day) => (WEEK_DAYS as readonly string[]).includes(day)) &&
    (v.defaultShiftId === null || typeof v.defaultShiftId === "string")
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
