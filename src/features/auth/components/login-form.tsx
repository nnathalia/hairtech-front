"use client"

import * as React from "react"
import Link from "next/link"
import { ArrowRight, Lock, Mail } from "lucide-react"

import { Field, FieldError, FieldLabel } from "@/shared/components/ui/field"
import { Input } from "@/shared/components/ui/input"

import { loginAction } from "../actions/auth-actions"
import { INITIAL_AUTH_FORM_STATE } from "../types/auth"
import {
  AuthFootnote,
  AuthFormAlert,
  AuthFormHeader,
  AuthSubmitButton,
} from "./auth-form-parts"
import { LoginNextInput } from "./login-next-input"
import { PasswordInput } from "./password-input"

/** Tela 01 · Login · RF01. */
function LoginForm({ notice }: { notice?: React.ReactNode }) {
  const [state, formAction, pending] = React.useActionState(
    loginAction,
    INITIAL_AUTH_FORM_STATE
  )
  const errors = state.fieldErrors ?? {}

  return (
    <div className="flex w-full max-w-93 flex-col">
      <AuthFormHeader title="Entrar na conta">Acesse o painel com suas credenciais.</AuthFormHeader>

      {notice}

      <form action={formAction} noValidate className="mt-6 flex flex-col">
        <React.Suspense fallback={null}>
          <LoginNextInput />
        </React.Suspense>

        <Field>
          <FieldLabel htmlFor="email">E-mail</FieldLabel>
          <Input
            id="email"
            name="email"
            type="email"
            icon={<Mail />}
            autoComplete="username"
            placeholder="voce@exemplo.com"
            inputMode="email"
            autoFocus
            defaultValue={state.fields?.email}
            aria-invalid={errors.email ? true : undefined}
            aria-describedby={errors.email ? "email-error" : undefined}
          />
          {errors.email && <FieldError id="email-error">{errors.email}</FieldError>}
        </Field>

        <Field className="mt-4">
          <FieldLabel htmlFor="password">Senha</FieldLabel>
          <PasswordInput
            id="password"
            name="password"
            autoComplete="current-password"
            placeholder="Digite sua senha"
            aria-invalid={errors.password ? true : undefined}
            aria-describedby={errors.password ? "password-error" : undefined}
          />
          {errors.password && <FieldError id="password-error">{errors.password}</FieldError>}
        </Field>

        <div className="mt-3.5 flex justify-end">
          <Link
            href="/recuperar-senha"
            className="rounded-sm text-[13px] font-semibold text-green underline-offset-4 hover:underline focus-visible:ring-3 focus-visible:ring-ring/25 focus-visible:outline-none"
          >
            Esqueci a senha
          </Link>
        </div>

        {state.message && <AuthFormAlert className="mt-5.5">{state.message}</AuthFormAlert>}

        <div className="mt-5.5">
          <AuthSubmitButton pending={pending}>
            Entrar
            {!pending && <ArrowRight aria-hidden />}
          </AuthSubmitButton>
        </div>
      </form>

      <div className="mt-5.5 flex items-center gap-3 text-xs text-subtle-2" aria-hidden>
        <span className="h-px flex-1 bg-border" />
        acesso seguro
        <span className="h-px flex-1 bg-border" />
      </div>

      <div className="mt-5.5">
        <AuthFootnote icon={Lock}>Conexão criptografada · dados em conformidade com a LGPD</AuthFootnote>
      </div>
    </div>
  )
}

export { LoginForm }
