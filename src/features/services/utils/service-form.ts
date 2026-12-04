import { normalizeCatalogName, validateCatalogName } from "@/shared/utils/catalog-name"

import type { Service, ServiceFormErrors, ServiceFormField, ServiceFormValues } from "../types/service"
import { formatPrice, parsePrice, PRICE_MAX, priceToInput } from "./format"

/**
 * Regras do cadastro de serviço, iguais às da API (hairtech-back:
 * create-service.dto). Validar aqui só adianta o aviso; a API valida de novo,
 * inclusive o nome repetido (409) e se a categoria e a especialidade existem.
 */
export const SERVICE_NAME_MAX_LENGTH = 120
export const DURATION_MIN = 1
/** Um dia: mais do que qualquer atendimento. */
export const DURATION_MAX = 1440

export function validateServiceName(name: string) {
  return validateCatalogName(name, {
    maxLength: SERVICE_NAME_MAX_LENGTH,
    requiredMessage: "Informe o nome do serviço.",
  })
}

export function validateDuration(text: string) {
  const value = text.trim()
  if (!value) return "Informe a duração em minutos."
  if (!/^\d+$/.test(value)) return "Use apenas números inteiros positivos."
  const minutes = Number(value)
  if (minutes < DURATION_MIN) return `A duração deve ser de pelo menos ${DURATION_MIN} minuto.`
  if (minutes > DURATION_MAX) return `A duração deve ser de no máximo ${DURATION_MAX} minutos (24 horas).`
  return undefined
}

export function validatePrice(text: string) {
  if (!text.trim()) return "Informe o preço."
  const price = parsePrice(text)
  if (price === null) return "Use o formato 0,00."
  if (price > PRICE_MAX) return `O preço deve ser no máximo ${formatPrice(PRICE_MAX)}.`
  return undefined
}

export function validateServiceForm(values: ServiceFormValues): ServiceFormErrors {
  const errors: ServiceFormErrors = {
    name: validateServiceName(values.name),
    categoryId: values.categoryId ? undefined : "Escolha a categoria.",
    specialtyId: values.specialtyId ? undefined : "Escolha a especialidade necessária.",
    duration: validateDuration(values.duration),
    price: validatePrice(values.price),
  }
  return Object.fromEntries(
    Object.entries(errors).filter(([, message]) => message !== undefined)
  ) as ServiceFormErrors
}

export function hasErrors(errors: object) {
  return Object.keys(errors).length > 0
}

/** Valores iniciais: vazio no cadastro; os dados do serviço na edição. */
export function initialServiceValues(service: Service | null): ServiceFormValues {
  if (!service) return { name: "", categoryId: "", specialtyId: "", duration: "", price: "" }
  return {
    name: service.name,
    categoryId: service.category.id,
    specialtyId: service.specialty.id,
    duration: String(service.durationMinutes),
    price: priceToInput(service.price),
  }
}

/** Corpo do POST /services (o serviço nasce ativo). */
export type ServiceCreatePayload = {
  name: string
  categoryId: string
  specialtyId: string
  durationMinutes: number
  price: number
}

/** Corpo do PATCH /services/:id: só o que mudou. */
export type ServiceUpdatePayload = Partial<ServiceCreatePayload>

/** Monta o payload a partir de valores já validados. */
export function buildServiceCreate(values: ServiceFormValues): ServiceCreatePayload {
  return {
    name: normalizeCatalogName(values.name),
    categoryId: values.categoryId,
    specialtyId: values.specialtyId,
    durationMinutes: Number(values.duration.trim()),
    price: parsePrice(values.price) ?? 0,
  }
}

export function buildServiceUpdate(values: ServiceFormValues, original: ServiceFormValues): ServiceUpdatePayload {
  const next = buildServiceCreate(values)
  const before = buildServiceCreate(original)
  return Object.fromEntries(
    (Object.keys(next) as (keyof ServiceCreatePayload)[])
      .filter((key) => next[key] !== before[key])
      .map((key) => [key, next[key]])
  ) as ServiceUpdatePayload
}

/** Associa uma mensagem de validação da API (400 ou 409 de nome repetido) ao campo. */
export function serviceFieldForApiMessage(message: string): ServiceFormField | undefined {
  const text = message.toLowerCase()
  if (text.includes("categoria")) return "categoryId"
  if (text.includes("especialidade")) return "specialtyId"
  if (text.includes("duração")) return "duration"
  if (text.includes("preço")) return "price"
  if (/\bnome\b/.test(text)) return "name"
  return undefined
}

export function serviceFieldErrorsFromApi(messages: string[]): ServiceFormErrors {
  const errors: ServiceFormErrors = {}
  for (const message of messages) {
    const field = serviceFieldForApiMessage(message)
    if (field) errors[field] ??= message
  }
  return errors
}

const SERVICE_FIELDS: ServiceFormField[] = ["name", "categoryId", "specialtyId", "duration", "price"]

/** Checagem de formato dos valores recebidos pela Server Action (vêm do navegador). */
export function isServiceFormValues(value: unknown): value is ServiceFormValues {
  if (!value || typeof value !== "object") return false
  const v = value as Record<string, unknown>
  return SERVICE_FIELDS.every((field) => typeof v[field] === "string")
}
