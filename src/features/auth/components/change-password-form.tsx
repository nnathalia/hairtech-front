"use client"

import * as React from "react"
import { LoaderCircle } from "lucide-react"

import { Button } from "@/shared/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/shared/components/ui/card"
import { Field, FieldError, FieldLabel } from "@/shared/components/ui/field"
import { useToast } from "@/shared/components/ui/toast"

import { changePasswordAction } from "../actions/auth-actions"
import type { ChangePasswordField, ChangePasswordResult } from "../utils/change-password"
import { PASSWORD_MIN_LENGTH } from "../utils/password-rules"
import { AuthFormAlert } from "./auth-form-parts"
import { PasswordInput } from "./password-input"

const FIELDS: { name: ChangePasswordField; label: string; autoComplete: string }[] = [
  { name: "currentPassword", label: "Senha atual", autoComplete: "current-password" },
  { name: "newPassword", label: "Nova senha", autoComplete: "new-password" },
  { name: "confirmNewPassword", label: "Confirmar nova senha", autoComplete: "new-password" },
]

type ChangePasswordFormProps = {
  /** E-mail da conta, para o gerenciador de senhas associar a nova senha. */
  email: string
}

/** Tela 28 · Configurações · Alterar senha — RF32. */
function ChangePasswordForm({ email }: ChangePasswordFormProps) {
  const toast = useToast()
  const formRef = React.useRef<HTMLFormElement>(null)
  const [pending, startTransition] = React.useTransition()
  const [error, setError] = React.useState<Extract<ChangePasswordResult, { status: "error" }> | null>(null)
  const [formKey, setFormKey] = React.useState(0)

  // Com Cache Components, o Next esconde a página com <Activity> em vez de
  // desmontá-la, e o que foi digitado continuaria lá na volta. Senhas não
  // devem sobreviver à saída da tela: ao esconder, o formulário é recriado
  // (campos, visibilidade das senhas e mensagens).
  React.useLayoutEffect(() => {
    return () => {
      setError(null)
      setFormKey((key) => key + 1)
    }
  }, [])

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const read = (name: ChangePasswordField) => String(data.get(name) ?? "")

    startTransition(async () => {
      const result = await changePasswordAction({
        currentPassword: read("currentPassword"),
        newPassword: read("newPassword"),
        confirmNewPassword: read("confirmNewPassword"),
      })
      if (result.status === "error") {
        setError(result)
        return
      }
      setError(null)
      formRef.current?.reset()
      toast.success({
        title: "Senha alterada",
        description: "Use a nova senha no próximo login. As sessões em outros dispositivos foram encerradas.",
      })
    })
  }

  const fieldErrors = error?.fieldErrors ?? {}

  return (
    <Card className="gap-4 rounded-xl py-5.5 shadow-none">
      <CardHeader className="gap-0.75">
        <CardTitle className="font-heading text-base font-bold">Alterar senha</CardTitle>
        <CardDescription className="text-[12.5px]">Confirme a senha atual para definir uma nova.</CardDescription>
      </CardHeader>
      <CardContent>
        <form key={formKey} ref={formRef} onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
          {/* Permite ao gerenciador de senhas associar a nova senha à conta. */}
          <input type="email" autoComplete="username" value={email} readOnly hidden />

          {FIELDS.map(({ name, label, autoComplete }) => {
            const message = fieldErrors[name]
            const errorId = `${name}-error`
            return (
              <Field key={name} className="gap-1.5">
                <FieldLabel htmlFor={name} className="text-[12.5px] font-medium">
                  {label}
                </FieldLabel>
                <PasswordInput
                  id={name}
                  name={name}
                  autoComplete={autoComplete}
                  required
                  className="h-10"
                  aria-invalid={message ? true : undefined}
                  aria-describedby={
                    name === "newPassword" ? cnIds(message && errorId, "password-hint") : message ? errorId : undefined
                  }
                />
                {message && <FieldError id={errorId}>{message}</FieldError>}
              </Field>
            )
          })}

          <p id="password-hint" className="text-[11.5px] text-subtle">
            Mínimo de {PASSWORD_MIN_LENGTH} caracteres, com letras maiúsculas, letras minúsculas e ao menos um número.
          </p>

          {error?.message && <AuthFormAlert>{error.message}</AuthFormAlert>}

          <div className="flex justify-end">
            <Button type="submit" disabled={pending} className="h-auto px-4.5 py-2.5 text-[13.5px]">
              {pending && <LoaderCircle aria-hidden className="animate-spin" />}
              Alterar senha
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}

/** Junta ids de `aria-describedby`, ignorando os vazios. */
function cnIds(...ids: (string | false | undefined)[]) {
  return ids.filter(Boolean).join(" ")
}

export { ChangePasswordForm }
