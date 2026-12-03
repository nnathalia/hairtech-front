import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/shared/components/ui/card"
import { Field, FieldLabel } from "@/shared/components/ui/field"
import { Input } from "@/shared/components/ui/input"

import { getCurrentUser } from "../services/current-user"
import { getRoleLabel } from "../utils/role-label"
import { ChangePasswordForm } from "./change-password-form"

/**
 * Tela 28 · Configurações · Meu Perfil — RF31 + RF32: dados da conta
 * (somente leitura, definidos pelo Administrador) e troca da própria senha.
 * Lê a sessão, então deve ficar dentro de um `<Suspense>`.
 */
async function MyProfileSection() {
  const user = await getCurrentUser()

  const fields = [
    { id: "account-name", label: "Nome completo", value: user.name },
    { id: "account-email", label: "E-mail", value: user.email },
    { id: "account-role", label: "Perfil de acesso", value: getRoleLabel(user.role) },
  ]

  return (
    <div className="flex w-full max-w-170 flex-col gap-5">
      <Card className="gap-4 rounded-xl py-5.5 shadow-none">
        <CardHeader className="gap-0.75">
          <CardTitle className="font-heading text-base font-bold">Dados da conta</CardTitle>
          <CardDescription className="text-[12.5px]">Definidos pelo administrador · somente leitura.</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          {fields.map(({ id, label, value }) => (
            <Field key={id} className="gap-1.5">
              <FieldLabel htmlFor={id} className="text-[12.5px] font-medium">
                {label}
              </FieldLabel>
              <Input
                id={id}
                value={value}
                readOnly
                className="h-10 border-transparent bg-muted px-3 text-ink/80 shadow-none hover:border-transparent focus-visible:border-transparent focus-visible:ring-0"
              />
            </Field>
          ))}
        </CardContent>
      </Card>

      <ChangePasswordForm email={user.email} />
    </div>
  )
}

/** Placeholder enquanto a sessão é validada. */
function MyProfileSectionSkeleton() {
  return (
    <div aria-hidden className="flex w-full max-w-170 flex-col gap-5">
      {[3, 3].map((rows, card) => (
        <div key={card} className="flex flex-col gap-4 rounded-xl border border-border bg-surface px-6 py-5.5">
          <span className="h-4 w-36 animate-pulse rounded bg-muted" />
          {Array.from({ length: rows }, (_, index) => (
            <span key={index} className="h-10 w-full animate-pulse rounded-lg bg-muted" />
          ))}
        </div>
      ))}
    </div>
  )
}

export { MyProfileSection, MyProfileSectionSkeleton }
