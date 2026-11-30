export type UserRole = "ADMIN" | "RECEPTIONIST" | "PROFESSIONAL"

/** Usuário autenticado, como devolvido por `POST /auth/login` e `GET /auth/me`. */
export type AuthUser = {
  id: string
  name: string
  email: string
  role: UserRole
  active: boolean
}

export type LoginResponse = {
  accessToken: string
  /** Validade do token em segundos. */
  expiresIn: number
  user: AuthUser
}

export type ForgotPasswordResponse = {
  message: string
  /** Presente apenas quando a API roda em `NODE_ENV=development`. */
  token?: string
}

/**
 * Estado devolvido pelas Server Actions de autenticação para o `useActionState`.
 * `fields` reapresenta os valores digitados (exceto senhas) após um erro.
 */
export type AuthFormState = {
  status: "idle" | "error" | "success"
  message?: string
  fieldErrors?: Partial<Record<"email" | "password" | "confirmPassword", string>>
  fields?: { email?: string }
  /** Link de redefinição exibido somente em desenvolvimento (a API ainda não envia e-mails). */
  devLink?: string
}

export const INITIAL_AUTH_FORM_STATE: AuthFormState = { status: "idle" }
