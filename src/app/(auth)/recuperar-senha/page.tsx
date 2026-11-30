import type { Metadata } from "next"

import { AuthBrandPanel, AuthShell, ForgotPasswordForm } from "@/features/auth"

export const metadata: Metadata = { title: "Recuperar senha" }

export default function ForgotPasswordPage() {
  return (
    <AuthShell
      panel={
        <AuthBrandPanel
          eyebrow="Recuperação de senha"
          title={
            <>
              Esqueceu
              <br />a senha?
            </>
          }
          description="Sem problema. Informe seu e-mail e enviaremos um link seguro para você criar uma nova senha."
        />
      }
    >
      <ForgotPasswordForm />
    </AuthShell>
  )
}
