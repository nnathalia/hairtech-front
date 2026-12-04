"use server"

import { refresh } from "next/cache"
import { unstable_rethrow } from "next/navigation"

import { ApiError, toUserMessage } from "@/features/auth"

import { createSpecialty, deleteSpecialty, updateSpecialty } from "../services/specialties-api"
import type { DeleteSpecialtyResult, SaveSpecialtyResult, SpecialtyFormValues } from "../types/specialty"
import { parseDeletionBlockers } from "../utils/deletion-blockers"
import {
  buildSpecialtyCreate,
  buildSpecialtyUpdate,
  fieldErrorsFromApi,
  hasErrors,
  isSpecialtyFormValues,
  validateSpecialtyForm,
} from "../utils/specialty-form"

type SaveSpecialtyInput = {
  values: SpecialtyFormValues
  /** Edição: a especialidade e os valores originais (só o que mudou é enviado). */
  edit?: { specialtyId: string; original: SpecialtyFormValues }
}

const INVALID_REQUEST = "Não foi possível ler os dados do formulário. Recarregue a página e tente de novo."
const FORBIDDEN = "Só o Administrador pode cadastrar, editar e excluir especialidades."

/**
 * RF12 — Cadastra (tela 11) ou edita uma especialidade. Os dados vêm do
 * navegador, então as regras são conferidas de novo aqui; a permissão
 * (apenas Administrador) e o nome repetido são verificados pela API.
 */
export async function saveSpecialtyAction(input: SaveSpecialtyInput): Promise<SaveSpecialtyResult> {
  const { values, edit } = input ?? {}
  if (
    !isSpecialtyFormValues(values) ||
    (edit && (typeof edit.specialtyId !== "string" || !isSpecialtyFormValues(edit.original)))
  ) {
    return { status: "error", message: INVALID_REQUEST }
  }

  const fieldErrors = validateSpecialtyForm(values)
  if (hasErrors(fieldErrors)) return { status: "error", fieldErrors }

  try {
    if (edit) {
      const update = buildSpecialtyUpdate(values, edit.original)
      if (Object.keys(update).length === 0) return { status: "success" }
      await updateSpecialty(edit.specialtyId, update)
    } else {
      await createSpecialty(buildSpecialtyCreate(values))
    }
  } catch (error) {
    unstable_rethrow(error)

    // 400 de validação e 409 de nome repetido viram erro no campo.
    if (error instanceof ApiError && (error.status === 400 || error.status === 409)) {
      const apiFieldErrors = fieldErrorsFromApi(error.messages)
      if (hasErrors(apiFieldErrors)) return { status: "error", fieldErrors: apiFieldErrors }
    }
    return { status: "error", message: toUserMessage(error, { 403: FORBIDDEN }) }
  }

  refresh()
  return { status: "success" }
}

/**
 * RF12 — Exclui a especialidade. A API recusa (409) as que estão em uso e diz
 * por quais serviços e profissionais; esse caso vira a tela 10b.
 */
export async function deleteSpecialtyAction(specialtyId: string): Promise<DeleteSpecialtyResult> {
  if (typeof specialtyId !== "string") return { status: "error", message: INVALID_REQUEST }

  try {
    await deleteSpecialty(specialtyId)
  } catch (error) {
    unstable_rethrow(error)

    if (error instanceof ApiError && error.status === 409) {
      return { status: "blocked", blockers: parseDeletionBlockers(error.messages) }
    }
    return { status: "error", message: toUserMessage(error, { 403: FORBIDDEN }) }
  }

  refresh()
  return { status: "success" }
}
