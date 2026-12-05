"use server"

import { redirect } from "next/navigation"

import { HOME_PATH, LOGIN_PATH, SIGN_OUT_PATH } from "../constants"
import * as authApi from "../services/auth-api"
import { createSession, deleteSession, getSessionToken } from "../services/session"
import type { AuthFormState } from "../types/auth"
import { ApiError, toUserMessage } from "../utils/api-error"
import {
  fieldErrorFromApi,
  validateChangePassword,
  type ChangePasswordInput,
  type ChangePasswordResult,
} from "../utils/change-password"
import { validatePassword } from "../utils/password-rules"
import { safeNextPath } from "../utils/route-access"

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function readText(formData: FormData, name: string) {
  const value = formData.get(name)
  return typeof value === "string" ? value : ""
}

function validateEmail(email: string) {
  if (!email) return "Informe o e-mail."
  if (!EMAIL_PATTERN.test(email)) return "Informe um e-mail válido."
  return undefined
}

/** RF01 — Login com e-mail e senha. */
export async function loginAction(
  _prev: AuthFormState,
  formData: FormData
): Promise<AuthFormState> {
  const email = readText(formData, "email").trim().toLowerCase()
  const password = readText(formData, "password")
  // Página que o usuário tentou abrir antes de ser mandado ao login (?next=).
  const destination = safeNextPath(readText(formData, "next"))

  const fieldErrors = {
    email: validateEmail(email),
    password: password ? undefined : "Informe a senha.",
  }
  if (fieldErrors.email || fieldErrors.password) {
    return { status: "error", fieldErrors, fields: { email } }
  }

  try {
    const { accessToken, expiresIn } = await authApi.login({ email, password })
    await createSession(accessToken, expiresIn)
  } catch (error) {
    return {
      status: "error",
      message: toUserMessage(error, { 400: "E-mail ou senha inválidos." }),
      fields: { email },
    }
  }

  redirect(destination)
}

/**
 * Encerra a sessão deste navegador: revoga o token na API (se houver) e apaga
 * o cookie. Mesmo se a API falhar (ex.: token já expirado), o cookie é removido.
 */
async function endCurrentSession() {
  const token = await getSessionToken()
  if (!token) return

  try {
    await authApi.logout(token)
  } catch {
    // A sessão local é encerrada de qualquer forma.
  }
  await deleteSession()
}

/** Logout: encerra a sessão deste navegador e volta para o login com um aviso. */
export async function logoutAction() {
  await endCurrentSession()
  redirect(`${LOGIN_PATH}?status=saiu`)
}

/**
 * RF32 — Tela 28 · O usuário logado troca a própria senha. Os dados vêm do
 * navegador, então as regras são conferidas de novo aqui. A sessão deste
 * navegador continua com o novo token devolvido pela API.
 */
export async function changePasswordAction(input: ChangePasswordInput): Promise<ChangePasswordResult> {
  const fields = {
    currentPassword: typeof input?.currentPassword === "string" ? input.currentPassword : "",
    newPassword: typeof input?.newPassword === "string" ? input.newPassword : "",
    confirmNewPassword: typeof input?.confirmNewPassword === "string" ? input.confirmNewPassword : "",
  }
  const fieldErrors = validateChangePassword(fields)
  if (fieldErrors) return { status: "error", fieldErrors }

  const token = await getSessionToken()
  if (!token) redirect(LOGIN_PATH)

  try {
    const { accessToken, expiresIn } = await authApi.changePassword(token, fields)
    await createSession(accessToken, expiresIn)
    return { status: "success" }
  } catch (error) {
    // Sessão encerrada ou conta inativa: o /sair apaga o cookie e avisa no login.
    if (error instanceof ApiError && error.status === 401) redirect(SIGN_OUT_PATH)
    if (error instanceof ApiError && error.status === 400) {
      const fieldError = fieldErrorFromApi(error.messages)
      if (fieldError) return { status: "error", fieldErrors: fieldError }
    }
    return { status: "error", message: toUserMessage(error) }
  }
}

/** RF04 — Solicita o link de recuperação de senha. */
export async function forgotPasswordAction(
  _prev: AuthFormState,
  formData: FormData
): Promise<AuthFormState> {
  const email = readText(formData, "email").trim().toLowerCase()

  const emailError = validateEmail(email)
  if (emailError) {
    return { status: "error", fieldErrors: { email: emailError }, fields: { email } }
  }

  try {
    const { token } = await authApi.requestPasswordReset({ email })
    // A API ainda não envia e-mails; em desenvolvimento ela devolve o token
    // para que o fluxo possa ser testado de ponta a ponta.
    const devLink =
      process.env.NODE_ENV === "development" && token
        ? `/redefinir-senha?${new URLSearchParams({ token, email })}`
        : undefined
    return { status: "success", fields: { email }, devLink }
  } catch (error) {
    return { status: "error", message: toUserMessage(error), fields: { email } }
  }
}

type SetPasswordInput = { token: string; password: string; confirmPassword: string }

function validateNewPassword({ token, password, confirmPassword }: SetPasswordInput) {
  if (!token) return { message: "Link inválido ou expirado." }
  const passwordError = validatePassword(password)
  if (passwordError) return { fieldErrors: { password: passwordError } }
  if (password !== confirmPassword) {
    return { fieldErrors: { confirmPassword: "As senhas não coincidem." } }
  }
  return null
}

function readSetPasswordInput(formData: FormData): SetPasswordInput {
  return {
    token: readText(formData, "token"),
    password: readText(formData, "password"),
    confirmPassword: readText(formData, "confirmPassword"),
  }
}

const INVALID_LINK_MESSAGE =
  "Este link é inválido ou já expirou. Solicite um novo link para continuar."

/**
 * RF03 — Primeiro acesso: define a senha a partir do convite.
 * Se o e-mail veio no link, já entra no painel; senão, segue para o login.
 * Uma sessão que já estivesse aberta neste navegador (de qualquer conta) é
 * encerrada antes, para o navegador nunca ficar com a sessão de outra pessoa.
 */
export async function firstAccessAction(
  _prev: AuthFormState,
  formData: FormData
): Promise<AuthFormState> {
  const input = readSetPasswordInput(formData)
  const email = readText(formData, "email").trim().toLowerCase()

  const invalid = validateNewPassword(input)
  if (invalid) return { status: "error", ...invalid }

  try {
    await authApi.completeFirstAccess({
      token: input.token,
      password: input.password,
      confirmPassword: input.confirmPassword,
    })
  } catch (error) {
    return { status: "error", message: toUserMessage(error, { 400: INVALID_LINK_MESSAGE }) }
  }

  await endCurrentSession()

  if (email) {
    try {
      const { accessToken, expiresIn } = await authApi.login({ email, password: input.password })
      await createSession(accessToken, expiresIn)
    } catch {
      redirect("/login?status=senha-definida")
    }
    redirect(HOME_PATH)
  }

  redirect("/login?status=senha-definida")
}

/**
 * RF04 — Redefine a senha a partir do link de recuperação. Encerra a sessão
 * aberta neste navegador, se houver, e volta para o login.
 */
export async function resetPasswordAction(
  _prev: AuthFormState,
  formData: FormData
): Promise<AuthFormState> {
  const input = readSetPasswordInput(formData)

  const invalid = validateNewPassword(input)
  if (invalid) return { status: "error", ...invalid }

  try {
    await authApi.resetPassword({
      token: input.token,
      password: input.password,
      confirmPassword: input.confirmPassword,
    })
  } catch (error) {
    return { status: "error", message: toUserMessage(error, { 400: INVALID_LINK_MESSAGE }) }
  }

  await endCurrentSession()
  redirect("/login?status=senha-redefinida")
}
