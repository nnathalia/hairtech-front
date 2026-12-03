import { validatePassword } from "./password-rules"

export type ChangePasswordField = "currentPassword" | "newPassword" | "confirmNewPassword"

export type ChangePasswordInput = Record<ChangePasswordField, string>

export type ChangePasswordResult =
  | { status: "success" }
  | { status: "error"; message?: string; fieldErrors?: Partial<Record<ChangePasswordField, string>> }

/** Confere os campos antes de chamar a API (as mesmas regras dela). `null` = tudo certo. */
export function validateChangePassword({
  currentPassword,
  newPassword,
  confirmNewPassword,
}: ChangePasswordInput): Partial<Record<ChangePasswordField, string>> | null {
  const errors: Partial<Record<ChangePasswordField, string>> = {}
  if (!currentPassword) errors.currentPassword = "Informe a senha atual."

  const passwordError = validatePassword(newPassword)
  if (!newPassword) errors.newPassword = "Informe a nova senha."
  else if (passwordError) errors.newPassword = passwordError
  else if (newPassword === currentPassword) errors.newPassword = "A nova senha deve ser diferente da atual."

  if (!confirmNewPassword) errors.confirmNewPassword = "Confirme a nova senha."
  else if (newPassword && confirmNewPassword !== newPassword) {
    errors.confirmNewPassword = "As senhas não coincidem."
  }

  return Object.keys(errors).length > 0 ? errors : null
}

/** Mensagens de 400 da API que pertencem a um campo (auth.service.ts / change-password.dto.ts). */
const API_FIELD_MESSAGES: { match: string; field: ChangePasswordField; message: string }[] = [
  { match: "Senha atual incorreta", field: "currentPassword", message: "Senha atual incorreta." },
  { match: "diferente da atual", field: "newPassword", message: "A nova senha deve ser diferente da atual." },
  { match: "não conferem", field: "confirmNewPassword", message: "As senhas não coincidem." },
]

/** Leva o erro da API para o campo certo; `null` se não for de um campo. */
export function fieldErrorFromApi(messages: string[]) {
  for (const { match, field, message } of API_FIELD_MESSAGES) {
    if (messages.some((text) => text.includes(match))) return { [field]: message }
  }
  return null
}
