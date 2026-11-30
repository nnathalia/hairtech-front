import { Suspense } from "react"
import type { Metadata } from "next"

import {
  AuthBrandPanel,
  AuthShell,
  InvalidLinkNotice,
  readLinkParams,
  SetPasswordForm,
} from "@/features/auth"

export const metadata: Metadata = { title: "Definir senha" }

/**
 * Tela 02 · Primeiro acesso · RF03.
 * Aberta pelo link do convite: /definir-senha?token=<64 hex>[&email=<e-mail>]
 */
export default function FirstAccessPage({ searchParams }: PageProps<"/definir-senha">) {
  return (
    <AuthShell
      panel={
        <AuthBrandPanel
          eyebrow="Primeiro acesso"
          title={
            <>
              Defina sua
              <br />
              senha de acesso.
            </>
          }
          description="Você foi convidado por um administrador. Crie uma senha pessoal para entrar no painel, ela é de seu conhecimento exclusivo."
        />
      }
    >
      <Suspense>
        <FirstAccessContent searchParams={searchParams} />
      </Suspense>
    </AuthShell>
  )
}

async function FirstAccessContent({
  searchParams,
}: Pick<PageProps<"/definir-senha">, "searchParams">) {
  const { token, email } = readLinkParams(await searchParams)
  if (!token) return <InvalidLinkNotice variant="first-access" />
  return <SetPasswordForm variant="first-access" token={token} email={email} />
}
