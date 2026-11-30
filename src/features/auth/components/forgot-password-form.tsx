"use client"

import * as React from "react"
import Link from "next/link"
import { ArrowLeft, Mail, MailCheck, Send } from "lucide-react"

import { Field, FieldError, FieldLabel } from "@/shared/components/ui/field"
import { Input } from "@/shared/components/ui/input"

import { forgotPasswordAction } from "../actions/auth-actions"
import { INITIAL_AUTH_FORM_STATE } from "../types/auth"
import { AuthFormAlert, AuthFormHeader, AuthSubmitButton } from "./auth-form-parts"

/** Tela 03 · Recuperar senha · RF04. */
function ForgotPasswordForm() {
  const [state, formAction, pending] = React.useActionState(
    forgotPasswordAction,
    INITIAL_AUTH_FORM_STATE
  )
  const emailError = state.fieldErrors?.email

  return (
    <div className="flex w-full max-w-95 flex-col">
      <AuthFormHeader icon={MailCheck} title="Recuperar acesso">
        Enviaremos um link de redefinição com prazo de validade.
      </AuthFormHeader>

      <form action={formAction} noValidate className="mt-6 flex flex-col">
        <Field>
          <FieldLabel htmlFor="email">E-mail cadastrado</FieldLabel>
          <Input
            id="email"
            name="email"
            type="email"
            icon={<Mail />}
            autoComplete="email"
            placeholder="voce@exemplo.com"
            inputMode="email"
            autoFocus
            defaultValue={state.fields?.email}
            aria-invalid={emailError ? true : undefined}
            aria-describedby={emailError ? "email-error" : undefined}
          />
          {emailError && <FieldError id="email-error">{emailError}</FieldError>}
        </Field>

        <div className="mt-4.5">
          <AuthSubmitButton pending={pending}>
            {!pending && <Send aria-hidden />}
            Enviar link de recuperação
          </AuthSubmitButton>
        </div>
      </form>

      {state.message && <AuthFormAlert className="mt-4.5">{state.message}</AuthFormAlert>}

      {state.status === "success" && (
        <div
          role="status"
          className="mt-4.5 flex items-start gap-2.75 rounded-lg border border-st-confirm-bg bg-success-bg px-3.75 py-3.25 text-[12.5px] leading-[1.45] text-success-ink"
        >
          <MailCheck aria-hidden size={18} className="shrink-0 text-green" />
          <div className="flex flex-1 flex-col gap-1.5">
            <p>
              Se houver uma conta associada a esse e-mail, o link de redefinição será enviado.
              Verifique também a caixa de spam.
            </p>
            {state.devLink && (
              <Link href={state.devLink} className="font-semibold text-green underline">
                Abrir link de redefinição (somente em desenvolvimento)
              </Link>
            )}
          </div>
        </div>
      )}

      <Link
        href="/login"
        className="mt-5 flex items-center justify-center gap-1.5 self-center rounded-sm text-[13px] font-semibold text-green underline-offset-4 hover:underline focus-visible:ring-3 focus-visible:ring-ring/25 focus-visible:outline-none"
      >
        <ArrowLeft aria-hidden size={15} />
        Voltar para o login
      </Link>
    </div>
  )
}

export { ForgotPasswordForm }
