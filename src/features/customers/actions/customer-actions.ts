"use server"

import { refresh } from "next/cache"
import { unstable_rethrow } from "next/navigation"

import { ApiError, toUserMessage } from "@/features/auth"

import { createCustomer, deleteCustomer, updateCustomer } from "../services/customers-api"
import type { CustomerFormValues, DeleteCustomerResult, SaveCustomerResult } from "../types/customer"
import {
  buildCustomerCreate,
  buildCustomerUpdate,
  fieldErrorsFromApi,
  hasErrors,
  isCustomerFormValues,
  parseBlockingAppointments,
  validateCustomerForm,
} from "../utils/customer-form"

type SaveCustomerInput = {
  values: CustomerFormValues
  /** Edição: o cliente e os valores originais (só o que mudou é enviado). */
  edit?: { customerId: string; original: CustomerFormValues }
}

const INVALID_REQUEST = "Não foi possível ler os dados do formulário. Recarregue a página e tente de novo."
const FORBIDDEN = "Seu perfil não pode cadastrar, editar nem excluir clientes."

/**
 * RF08 — Cadastra (tela 13) ou edita um cliente. Os dados vêm do navegador,
 * então as regras são conferidas de novo aqui; a permissão (Administrador e
 * Recepcionista) é verificada pela API.
 */
export async function saveCustomerAction(input: SaveCustomerInput): Promise<SaveCustomerResult> {
  const { values, edit } = input ?? {}
  if (
    !isCustomerFormValues(values) ||
    (edit && (typeof edit.customerId !== "string" || !isCustomerFormValues(edit.original)))
  ) {
    return { status: "error", message: INVALID_REQUEST }
  }

  const fieldErrors = validateCustomerForm(values)
  if (hasErrors(fieldErrors)) return { status: "error", fieldErrors }

  try {
    if (edit) {
      const update = buildCustomerUpdate(values, edit.original)
      if (Object.keys(update).length === 0) return { status: "success" }
      await updateCustomer(edit.customerId, update)
    } else {
      await createCustomer(buildCustomerCreate(values))
    }
  } catch (error) {
    unstable_rethrow(error)

    // 400 de validação e 409 de telefone repetido viram erro no campo.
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
 * RF10 — Exclui o cliente. A API recusa (409) quem tem agendamentos e diz
 * quantos; esse caso vira a tela 12b.
 */
export async function deleteCustomerAction(customerId: string): Promise<DeleteCustomerResult> {
  if (typeof customerId !== "string") return { status: "error", message: INVALID_REQUEST }

  try {
    await deleteCustomer(customerId)
  } catch (error) {
    unstable_rethrow(error)

    if (error instanceof ApiError && error.status === 409) {
      return { status: "blocked", appointments: parseBlockingAppointments(error.messages) }
    }
    return { status: "error", message: toUserMessage(error, { 403: FORBIDDEN }) }
  }

  refresh()
  return { status: "success" }
}
