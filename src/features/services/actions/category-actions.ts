"use server"

import { refresh } from "next/cache"
import { unstable_rethrow } from "next/navigation"

import { ApiError, toUserMessage } from "@/features/auth"

import { createCategory, deleteCategory, updateCategory } from "../services/categories-api"
import type { CategoryFormErrors, CategoryFormValues, DeleteCategoryResult, SaveResult } from "../types/service"
import {
  buildCategoryCreate,
  buildCategoryUpdate,
  categoryFieldErrorsFromApi,
  isCategoryFormValues,
  validateCategoryForm,
} from "../utils/category-form"
import { parseCategoryBlocker } from "../utils/deletion"
import { hasErrors } from "../utils/service-form"

type SaveCategoryInput = {
  values: CategoryFormValues
  /** Edição: a categoria e os valores originais (só o que mudou é enviado). */
  edit?: { categoryId: string; original: CategoryFormValues }
}

const INVALID_REQUEST = "Não foi possível ler os dados do formulário. Recarregue a página e tente de novo."
const FORBIDDEN = "Só o Administrador pode cadastrar, editar e excluir categorias."

/**
 * RF14 — Cadastra (tela 18) ou edita uma categoria. As regras são conferidas
 * de novo aqui; a permissão e o nome repetido são verificados pela API.
 */
export async function saveCategoryAction(input: SaveCategoryInput): Promise<SaveResult<CategoryFormErrors>> {
  const { values, edit } = input ?? {}
  if (
    !isCategoryFormValues(values) ||
    (edit && (typeof edit.categoryId !== "string" || !isCategoryFormValues(edit.original)))
  ) {
    return { status: "error", message: INVALID_REQUEST }
  }

  const fieldErrors = validateCategoryForm(values)
  if (hasErrors(fieldErrors)) return { status: "error", fieldErrors }

  try {
    if (edit) {
      const update = buildCategoryUpdate(values, edit.original)
      if (Object.keys(update).length === 0) return { status: "success" }
      await updateCategory(edit.categoryId, update)
    } else {
      await createCategory(buildCategoryCreate(values))
    }
  } catch (error) {
    unstable_rethrow(error)

    if (error instanceof ApiError && (error.status === 400 || error.status === 409)) {
      const apiFieldErrors = categoryFieldErrorsFromApi(error.messages)
      if (hasErrors(apiFieldErrors)) return { status: "error", fieldErrors: apiFieldErrors }
    }
    return { status: "error", message: toUserMessage(error, { 403: FORBIDDEN }) }
  }

  refresh()
  return { status: "success" }
}

/**
 * RF14 — Exclui a categoria. A API recusa (409) as que têm serviços e diz
 * quais; esse caso vira a tela 17b.
 */
export async function deleteCategoryAction(categoryId: string): Promise<DeleteCategoryResult> {
  if (typeof categoryId !== "string") return { status: "error", message: INVALID_REQUEST }

  try {
    await deleteCategory(categoryId)
  } catch (error) {
    unstable_rethrow(error)

    if (error instanceof ApiError && error.status === 409) {
      return { status: "blocked", blocker: parseCategoryBlocker(error.messages) }
    }
    return { status: "error", message: toUserMessage(error, { 403: FORBIDDEN }) }
  }

  refresh()
  return { status: "success" }
}
