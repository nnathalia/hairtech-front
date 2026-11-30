"use client"

import * as React from "react"
import { CircleCheckBig, Clock, KeyRound, ShieldCheck } from "lucide-react"

import { Field, FieldError, FieldLabel } from "@/shared/components/ui/field"

import { firstAccessAction, resetPasswordAction } from "../actions/auth-actions"
import { INITIAL_AUTH_FORM_STATE } from "../types/auth"
import { INVITE_LINK_VALIDITY, RESET_LINK_VALIDITY } from "../utils/link-validity"
import {
  AccountEmail,
  AuthFootnote,
  AuthFormAlert,
  AuthFormHeader,
  AuthSubmitButton,
} from "./auth-form-parts"
import { PasswordInput } from "./password-input"
import { PasswordRequirements } from "./password-requirements"

const VARIANTS = {
  "first-access": {
    action: firstAccessAction,
    title: "Criar senha",
    submit: "Definir senha e entrar",
    footnote: `Este link de convite expira em ${INVITE_LINK_VALIDITY}`,
  },
  reset: {
    action: resetPasswordAction,
    title: "Redefinir senha",
    submit: "Redefinir senha",
    footnote: `Este link expira em ${RESET_LINK_VALIDITY} e permite um único uso`,
  },
} as const

type SetPasswordFormProps = {
  /** `first-access` = tela 02 (RF03); `reset` = tela 03b (RF04). */
  variant: keyof typeof VARIANTS
  token: string
  email?: string
}

function SetPasswordForm({ variant, token, email }: SetPasswordFormProps) {
  const copy = VARIANTS[variant]
  const [state, formAction, pending] = React.useActionState(copy.action, INITIAL_AUTH_FORM_STATE)
  const [password, setPassword] = React.useState("")
  const [confirmPassword, setConfirmPassword] = React.useState("")
  const [visible, setVisible] = React.useState(false)

  const errors = state.fieldErrors ?? {}
  const matches = confirmPassword.length > 0 && confirmPassword === password

  return (
    <div className="flex w-full max-w-95 flex-col">
      <AuthFormHeader icon={KeyRound} title={copy.title}>
        {email ? <AccountEmail email={email} /> : null}
      </AuthFormHeader>

      <form action={formAction} noValidate className="mt-6 flex flex-col">
        <input type="hidden" name="token" value={token} />
        {email && <input type="hidden" name="email" value={email} />}
        {/* Permite ao gerenciador de senhas associar a nova senha à conta. */}
        {email && (
          <input type="email" autoComplete="username" value={email} readOnly hidden />
        )}

        <Field>
          <FieldLabel htmlFor="password">Nova senha</FieldLabel>
          <PasswordInput
            id="password"
            name="password"
            autoComplete="new-password"
            placeholder="Crie uma senha"
            autoFocus
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            visible={visible}
            onVisibleChange={setVisible}
            aria-invalid={errors.password ? true : undefined}
            aria-describedby={
              errors.password ? "password-error password-rules" : "password-rules"
            }
          />
          {errors.password && <FieldError id="password-error">{errors.password}</FieldError>}
        </Field>

        <Field className="mt-4">
          <FieldLabel htmlFor="confirmPassword">Confirmar senha</FieldLabel>
          <PasswordInput
            id="confirmPassword"
            name="confirmPassword"
            autoComplete="new-password"
            placeholder="Repita a senha"
            value={confirmPassword}
            onChange={(event) => setConfirmPassword(event.target.value)}
            visible={visible}
            hideToggle
            trailing={
              matches ? (
                <CircleCheckBig aria-label="As senhas coincidem" className="size-4.25! text-green" />
              ) : undefined
            }
            aria-invalid={errors.confirmPassword ? true : undefined}
            aria-describedby={errors.confirmPassword ? "confirm-error" : undefined}
          />
          {errors.confirmPassword && (
            <FieldError id="confirm-error">{errors.confirmPassword}</FieldError>
          )}
        </Field>

        <div className="mt-3.5">
          <PasswordRequirements id="password-rules" password={password} />
        </div>

        {state.message && <AuthFormAlert className="mt-5.5">{state.message}</AuthFormAlert>}

        <div className="mt-5.5">
          <AuthSubmitButton pending={pending}>
            {!pending && <ShieldCheck aria-hidden />}
            {copy.submit}
          </AuthSubmitButton>
        </div>
      </form>

      <div className="mt-4">
        <AuthFootnote icon={Clock}>{copy.footnote}</AuthFootnote>
      </div>
    </div>
  )
}

export { SetPasswordForm }
