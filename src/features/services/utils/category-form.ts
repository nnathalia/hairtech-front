import { normalizeCatalogName, validateCatalogName } from "@/shared/utils/catalog-name"

import type { Category, CategoryFormErrors, CategoryFormField, CategoryFormValues } from "../types/service"

/**
 * Regras do cadastro de categoria, iguais às da API (hairtech-back:
 * create-category.dto). A API valida de novo, inclusive o nome repetido (409).
 */
export const CATEGORY_NAME_MAX_LENGTH = 80
export const CATEGORY_DESCRIPTION_MAX_LENGTH = 255

export function validateCategoryName(name: string) {
  return validateCatalogName(name, {
    maxLength: CATEGORY_NAME_MAX_LENGTH,
    requiredMessage: "Informe o nome da categoria.",
  })
}

export function validateCategoryForm(values: CategoryFormValues): CategoryFormErrors {
  const errors: CategoryFormErrors = {}
  const name = validateCategoryName(values.name)
  if (name) errors.name = name
  if (values.description.trim().length > CATEGORY_DESCRIPTION_MAX_LENGTH) {
    errors.description = `A descrição deve ter no máximo ${CATEGORY_DESCRIPTION_MAX_LENGTH} caracteres.`
  }
  return errors
}

/** Valores iniciais: vazio no cadastro; os dados da categoria na edição. */
export function initialCategoryValues(category: Category | null): CategoryFormValues {
  return { name: category?.name ?? "", description: category?.description ?? "" }
}

/** Corpo do POST /categories. A descrição vazia não vai. */
export type CategoryCreatePayload = { name: string; description?: string }

/** Corpo do PATCH /categories/:id: só o que mudou; `null` apaga a descrição. */
export type CategoryUpdatePayload = { name?: string; description?: string | null }

export function buildCategoryCreate(values: CategoryFormValues): CategoryCreatePayload {
  const payload: CategoryCreatePayload = { name: normalizeCatalogName(values.name) }
  const description = values.description.trim()
  if (description) payload.description = description
  return payload
}

export function buildCategoryUpdate(values: CategoryFormValues, original: CategoryFormValues): CategoryUpdatePayload {
  const payload: CategoryUpdatePayload = {}
  const name = normalizeCatalogName(values.name)
  const description = values.description.trim()

  if (name !== normalizeCatalogName(original.name)) payload.name = name
  if (description !== original.description.trim()) payload.description = description || null
  return payload
}

/** Associa uma mensagem de validação da API (400 ou 409 de nome repetido) ao campo. */
export function categoryFieldErrorsFromApi(messages: string[]): CategoryFormErrors {
  const errors: CategoryFormErrors = {}
  for (const message of messages) {
    const text = message.toLowerCase()
    const field: CategoryFormField | undefined = text.includes("descrição")
      ? "description"
      : /\bnome\b/.test(text)
        ? "name"
        : undefined
    if (field) errors[field] ??= message
  }
  return errors
}

/** Checagem de formato dos valores recebidos pela Server Action (vêm do navegador). */
export function isCategoryFormValues(value: unknown): value is CategoryFormValues {
  if (!value || typeof value !== "object") return false
  const v = value as Record<string, unknown>
  return typeof v.name === "string" && typeof v.description === "string"
}
