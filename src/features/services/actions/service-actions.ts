"use server"

import { refresh } from "next/cache"
import { unstable_rethrow } from "next/navigation"

import { ApiError, toUserMessage } from "@/features/auth"

import { createService, deleteService, updateService } from "../services/services-api"
import type { DeleteServiceResult, SaveResult, ServiceFormErrors, ServiceFormValues } from "../types/service"
import { parseAppointmentCount } from "../utils/deletion"
import {
  buildServiceCreate,
  buildServiceUpdate,
  hasErrors,
  isServiceFormValues,
  serviceFieldErrorsFromApi,
  validateServiceForm,
} from "../utils/service-form"

type SaveServiceInput = {
  values: ServiceFormValues
  /** Edição: o serviço e os valores originais (só o que mudou é enviado). */
  edit?: { serviceId: string; original: ServiceFormValues }
}

const INVALID_REQUEST = "Não foi possível ler os dados do formulário. Recarregue a página e tente de novo."
const FORBIDDEN = "Só o Administrador pode cadastrar, editar e excluir serviços."

/**
 * RF15 — Cadastra (tela 16) ou edita um serviço. Os dados vêm do navegador,
 * então as regras são conferidas de novo aqui; a permissão (apenas
 * Administrador), o nome repetido e a existência da categoria e da
 * especialidade são verificados pela API.
 */
export async function saveServiceAction(input: SaveServiceInput): Promise<SaveResult<ServiceFormErrors>> {
  const { values, edit } = input ?? {}
  if (
    !isServiceFormValues(values) ||
    (edit && (typeof edit.serviceId !== "string" || !isServiceFormValues(edit.original)))
  ) {
    return { status: "error", message: INVALID_REQUEST }
  }

  const fieldErrors = validateServiceForm(values)
  if (hasErrors(fieldErrors)) return { status: "error", fieldErrors }

  try {
    if (edit) {
      const update = buildServiceUpdate(values, edit.original)
      if (Object.keys(update).length === 0) return { status: "success" }
      await updateService(edit.serviceId, update)
    } else {
      await createService(buildServiceCreate(values))
    }
  } catch (error) {
    unstable_rethrow(error)

    // 400 de validação (ou categoria/especialidade apagada) e 409 de nome repetido viram erro no campo.
    if (error instanceof ApiError && (error.status === 400 || error.status === 409)) {
      const apiFieldErrors = serviceFieldErrorsFromApi(error.messages)
      if (hasErrors(apiFieldErrors)) return { status: "error", fieldErrors: apiFieldErrors }
    }
    return { status: "error", message: toUserMessage(error, { 403: FORBIDDEN }) }
  }

  refresh()
  return { status: "success" }
}

/**
 * RF15 — Exclui o serviço. A API recusa (409) os que têm agendamentos e diz
 * quantos; esse caso vira a tela 15b.
 */
export async function deleteServiceAction(serviceId: string): Promise<DeleteServiceResult> {
  if (typeof serviceId !== "string") return { status: "error", message: INVALID_REQUEST }

  try {
    await deleteService(serviceId)
  } catch (error) {
    unstable_rethrow(error)

    if (error instanceof ApiError && error.status === 409) {
      return { status: "blocked", appointments: parseAppointmentCount(error.messages) }
    }
    return { status: "error", message: toUserMessage(error, { 403: FORBIDDEN }) }
  }

  refresh()
  return { status: "success" }
}
