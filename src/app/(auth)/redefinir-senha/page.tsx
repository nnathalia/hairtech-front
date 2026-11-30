import { Suspense } from "react"
import type { Metadata } from "next"

import {
  AuthBrandPanel,
  AuthShell,
  InvalidLinkNotice,
  RESET_LINK_VALIDITY,
  readLinkParams,
  SetPasswordForm,
} from "@/features/auth"

export const metadata: Metadata = { title: "Redefinir senha" }

/**
 * Tela 03b · Redefinir senha · RF04.
 * Aberta pelo link de recuperação: /redefinir-senha?token=<64 hex>[&email=<e-mail>]
 */
export default function ResetPasswordPage({ searchParams }: PageProps<"/redefinir-senha">) {
  return (
    <AuthShell
      panel={
        <AuthBrandPanel
          eyebrow="Recuperação de senha"
          title={
            <>
              Redefina sua
              <br />
              senha de acesso.
            </>
          }
          description={`Você abriu este link a partir do e-mail de recuperação. Ele vale por ${RESET_LINK_VALIDITY}, permite um único uso e, ao ser concluído, encerra as sessões abertas em outros dispositivos.`}
        />
      }
    >
      <Suspense>
        <ResetPasswordContent searchParams={searchParams} />
      </Suspense>
    </AuthShell>
  )
}

async function ResetPasswordContent({
  searchParams,
}: Pick<PageProps<"/redefinir-senha">, "searchParams">) {
  const { token, email } = readLinkParams(await searchParams)
  if (!token) return <InvalidLinkNotice variant="reset" />
  return <SetPasswordForm variant="reset" token={token} email={email} />
}
