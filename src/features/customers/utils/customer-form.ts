import { APP_TIME_ZONE } from "@/shared/utils/time-zone"

import type {
  Customer,
  CustomerFormErrors,
  CustomerFormField,
  CustomerFormValues,
} from "../types/customer"
import { formatPhone, isValidPhone, phoneDigits } from "./phone"

/**
 * Regras do cadastro de cliente, iguais às da API (hairtech-back:
 * create-customer.dto, is-person-name, is-phone-br, is-birth-date). Validar
 * aqui só adianta o aviso; a API valida de novo.
 */
export const NAME_MIN_LENGTH = 2
export const NAME_MAX_LENGTH = 120
export const NOTES_MAX_LENGTH = 1000
const MIN_BIRTH_DATE = "1900-01-01"

const NAME_PATTERN = /^[\p{L}\p{M}]+(?:[ '’.-]+[\p{L}\p{M}]+)*\.?$/u
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/

/** Espaços nas pontas e repetidos são removidos antes de validar e salvar. */
export function normalizeName(name: string) {
  return name.trim().replace(/\s+/g, " ")
}

/** Hoje (AAAA-MM-DD) no fuso do estabelecimento. */
export function todayInEstablishment() {
  return new Intl.DateTimeFormat("en-CA", { timeZone: APP_TIME_ZONE }).format(new Date())
}

export function validateName(rawName: string): string | undefined {
  const name = normalizeName(rawName)
  if (!name) return "Informe o nome completo."
  if (name.length < NAME_MIN_LENGTH) return `O nome deve ter pelo menos ${NAME_MIN_LENGTH} caracteres.`
  if (name.length > NAME_MAX_LENGTH) return `O nome deve ter no máximo ${NAME_MAX_LENGTH} caracteres.`
  if (!NAME_PATTERN.test(name)) return "Use apenas letras, espaços, hífen, apóstrofo e ponto."
  return undefined
}

export function validatePhone(phone: string): string | undefined {
  if (!phoneDigits(phone)) return "Informe o telefone."
  if (!isValidPhone(phone)) return "Telefone inválido. Informe DDD e número, ex.: (69) 99988-7766."
  return undefined
}

export function validateBirthDate(birthDate: string, today: string): string | undefined {
  if (!birthDate) return undefined
  if (!DATE_PATTERN.test(birthDate) || Number.isNaN(Date.parse(birthDate))) return "Data de nascimento inválida."
  if (birthDate > today) return "A data de nascimento não pode ser no futuro."
  if (birthDate < MIN_BIRTH_DATE) return "A data de nascimento não pode ser antes de 1900."
  return undefined
}

export function validateNotes(notes: string): string | undefined {
  if (notes.trim().length > NOTES_MAX_LENGTH) {
    return `As observações devem ter no máximo ${NOTES_MAX_LENGTH} caracteres.`
  }
  return undefined
}

export function validateCustomerForm(values: CustomerFormValues, today = todayInEstablishment()): CustomerFormErrors {
  const errors: CustomerFormErrors = {
    name: validateName(values.name),
    phone: validatePhone(values.phone),
    birthDate: validateBirthDate(values.birthDate, today),
    notes: validateNotes(values.notes),
  }
  return Object.fromEntries(
    Object.entries(errors).filter(([, message]) => message !== undefined)
  ) as CustomerFormErrors
}

export function hasErrors(errors: CustomerFormErrors) {
  return Object.keys(errors).length > 0
}

/** Valores iniciais: vazio no cadastro; os dados do cliente na edição. */
export function initialCustomerValues(customer: Customer | null): CustomerFormValues {
  if (!customer) return { name: "", phone: "", birthDate: "", notes: "" }
  return {
    name: customer.name,
    phone: formatPhone(customer.phone),
    birthDate: customer.birthDate ?? "",
    notes: customer.notes ?? "",
  }
}

/** Corpo do POST /customers. Campos opcionais vazios não vão. */
export type CustomerCreatePayload = {
  name: string
  phone: string
  birthDate?: string
  notes?: string
}

/** Corpo do PATCH /customers/:id: só o que mudou; `null` apaga o campo. */
export type CustomerUpdatePayload = {
  name?: string
  phone?: string
  birthDate?: string | null
  notes?: string | null
}

export function buildCustomerCreate(values: CustomerFormValues): CustomerCreatePayload {
  const payload: CustomerCreatePayload = { name: normalizeName(values.name), phone: phoneDigits(values.phone) }
  if (values.birthDate) payload.birthDate = values.birthDate
  const notes = values.notes.trim()
  if (notes) payload.notes = notes
  return payload
}

export function buildCustomerUpdate(
  values: CustomerFormValues,
  original: CustomerFormValues
): CustomerUpdatePayload {
  const payload: CustomerUpdatePayload = {}
  const name = normalizeName(values.name)
  const phone = phoneDigits(values.phone)
  const notes = values.notes.trim()

  if (name !== normalizeName(original.name)) payload.name = name
  if (phone !== phoneDigits(original.phone)) payload.phone = phone
  if (values.birthDate !== original.birthDate) payload.birthDate = values.birthDate || null
  if (notes !== original.notes.trim()) payload.notes = notes || null
  return payload
}

/** Associa uma mensagem de validação da API ao campo do formulário. */
export function fieldForApiMessage(message: string): CustomerFormField | undefined {
  const text = message.toLowerCase()
  if (text.includes("telefone")) return "phone"
  if (text.includes("nascimento")) return "birthDate"
  if (text.includes("observaç")) return "notes"
  if (/\bnome\b/.test(text)) return "name"
  return undefined
}

export function fieldErrorsFromApi(messages: string[]): CustomerFormErrors {
  const errors: CustomerFormErrors = {}
  for (const message of messages) {
    const field = fieldForApiMessage(message)
    if (field) errors[field] ??= message
  }
  return errors
}

/** Checagem de formato dos valores recebidos pela Server Action (vêm do navegador). */
export function isCustomerFormValues(value: unknown): value is CustomerFormValues {
  if (!value || typeof value !== "object") return false
  const v = value as Record<string, unknown>
  return (
    typeof v.name === "string" &&
    typeof v.phone === "string" &&
    typeof v.birthDate === "string" &&
    typeof v.notes === "string"
  )
}

/**
 * Total de agendamentos do 409 de exclusão ("…registros vinculados: 5
 * agendamentos."); `null` quando a mensagem não o informa.
 */
export function parseBlockingAppointments(messages: string[]): number | null {
  for (const message of messages) {
    const match = /(\d+)\s+agendamentos?\b/i.exec(message)
    if (match) return Number(match[1])
  }
  return null
}
