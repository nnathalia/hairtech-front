import Link from "next/link"
import type { Metadata } from "next"
import { ArrowLeft, Compass } from "lucide-react"

import { StatusScreen } from "@/shared/components/status-screen"
import { buttonVariants } from "@/shared/components/ui/button"

export const metadata: Metadata = { title: "Página não encontrada" }

/**
 * 404 de qualquer endereço que não existe no app. Fica fora do painel (vale
 * também para quem não entrou), então leva para o início: o proxy decide
 * entre a agenda e o login. Server Component, sem JS extra em toda página.
 */
export default function NotFound() {
  return (
    <StatusScreen
      size="page"
      icon={<Compass />}
      eyebrow="Erro 404"
      title="Página não encontrada"
      description="O endereço pode estar incorreto, ou a página foi removida. Confira o link ou volte para o início."
      actions={
        <Link href="/" className={buttonVariants()}>
          <ArrowLeft aria-hidden />
          Voltar para o início
        </Link>
      }
    />
  )
}
