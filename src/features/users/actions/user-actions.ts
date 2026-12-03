"use server"

import { refresh } from "next/cache"
import { unstable_rethrow } from "next/navigation"

import { ApiError, toUserMessage } from "@/features/auth"

import {
  createUser,
  getFutureAppointments,
  resendFirstAccessLink,
  setUserActive,
  updateUser,
} from "../services/users-api"
import type {
  ResendFirstAccessLinkResult,
  SaveUserResult,
  ToggleUserActiveResult,
  UserFormValues,
} from "../types/user"
import {
  isFutureAppointmentsConflict,
  parseFutureAppointmentsTotal,
} from "../utils/future-appointments"
import {
  buildUserUpdate,
  fieldErrorsFromApi,
  hasErrors,
  isUserFormValues,
  normalizeEmail,
  normalizeName,
  validateUserForm,
} from "../utils/user-form"

type SaveUserInput = {
  values: UserFormValues
  /** Edição: o usuário e os valores originais (só o que mudou é enviado). */
  edit?: { userId: string; original: UserFormValues }
}

const DUPLICATE_EMAIL = "Já existe um usuário com este e-mail."
const INVALID_REQUEST = "Não foi possível ler os dados do formulário. Recarregue a página e tente de novo."

/**
 * RF05 — Cadastra (telas 05 · 06 · 06b) ou edita um usuário. Os dados vêm do
 * navegador, então formato e regras são conferidos de novo aqui; a permissão
 * (só Administrador) é verificada pela API.
 */
export async function saveUserAction(input: SaveUserInput): Promise<SaveUserResult> {
  const { values, edit } = input ?? {}
  if (
    !isUserFormValues(values) ||
    (edit && (typeof edit.userId !== "string" || !isUserFormValues(edit.original)))
  ) {
    return { status: "error", message: INVALID_REQUEST }
  }

  const fieldErrors = validateUserForm(values)
  if (hasErrors(fieldErrors) || !values.role) return { status: "error", fieldErrors }

  let devLink: string | undefined
  try {
    if (edit) {
      const update = buildUserUpdate(values, edit.original)
      if (Object.keys(update).length === 0) return { status: "success" }
      await updateUser(edit.userId, update)
    } else {
      const email = normalizeEmail(values.email)
      const { firstAccessToken } = await createUser({
        name: normalizeName(values.name),
        email,
        role: values.role,
        professional:
          values.role === "PROFESSIONAL"
            ? { specialtyIds: values.specialtyIds, workDays: values.workDays }
            : undefined,
      })
      // A API envia o link por e-mail; em desenvolvimento ela também devolve o
      // token, para testar o primeiro acesso sem depender da caixa de entrada.
      if (process.env.NODE_ENV === "development" && firstAccessToken) {
        devLink = `/definir-senha?${new URLSearchParams({ token: firstAccessToken, email })}`
      }
    }
  } catch (error) {
    unstable_rethrow(error)

    if (error instanceof ApiError && error.status === 409 && error.messages.some((m) => m.includes("E-mail"))) {
      return { status: "error", fieldErrors: { email: DUPLICATE_EMAIL } }
    }
    if (error instanceof ApiError && error.status === 400) {
      const apiFieldErrors = fieldErrorsFromApi(error.messages)
      if (hasErrors(apiFieldErrors)) return { status: "error", fieldErrors: apiFieldErrors }
    }
    return { status: "error", message: toUserMessage(error) }
  }

  refresh()
  return { status: "success", devLink }
}

type ToggleUserActiveInput = {
  userId: string
  active: boolean
  /** Só para profissionais: usado para explicar um bloqueio por atendimentos futuros. */
  professionalId?: string
}

/**
 * RF06 — Inativa ou reativa um usuário. A permissão (só Administrador) e a
 * regra dos atendimentos futuros são verificadas pela API; aqui só traduzimos
 * a resposta para a tela.
 */
export async function toggleUserActiveAction({
  userId,
  active,
  professionalId,
}: ToggleUserActiveInput): Promise<ToggleUserActiveResult> {
  if (typeof userId !== "string" || typeof active !== "boolean") {
    return { status: "error", message: INVALID_REQUEST }
  }

  try {
    await setUserActive(userId, active)
  } catch (error) {
    unstable_rethrow(error)

    // Só o 409 de atendimentos futuros vira a tela 04c; os outros (edição
    // simultânea, por exemplo) seguem como erro comum.
    if (
      !active &&
      error instanceof ApiError &&
      error.status === 409 &&
      isFutureAppointmentsConflict(error.messages)
    ) {
      const total = parseFutureAppointmentsTotal(error.messages)
      try {
        if (typeof professionalId === "string") {
          return { status: "blocked", appointments: await getFutureAppointments(professionalId, total) }
        }
      } catch (lookupError) {
        unstable_rethrow(lookupError)
      }
      // Sem conseguir buscar o próximo atendimento, ainda mostra o bloqueio com o total da API.
      if (total !== null) {
        return { status: "blocked", appointments: { total, next: null, today: "" } }
      }
    }

    return { status: "error", message: toUserMessage(error) }
  }

  refresh()
  return { status: "success", active }
}

/** A API responde 503 quando o servidor de e-mail falha; o link anterior continua valendo. */
const MAIL_UNAVAILABLE =
  "Não foi possível enviar o e-mail agora. O link anterior continua valendo; tente novamente mais tarde."

/**
 * Reenvia o link de primeiro acesso (24 h) para quem ainda não definiu a
 * senha. A API recusa (409) usuários inativos ou que já definiram a senha.
 */
export async function resendFirstAccessLinkAction(userId: string): Promise<ResendFirstAccessLinkResult> {
  if (typeof userId !== "string") return { status: "error", message: INVALID_REQUEST }

  try {
    await resendFirstAccessLink(userId)
  } catch (error) {
    unstable_rethrow(error)
    return { status: "error", message: toUserMessage(error, { 503: MAIL_UNAVAILABLE }) }
  }

  refresh()
  return { status: "success" }
}
