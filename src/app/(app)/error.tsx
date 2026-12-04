"use client"

import Link from "next/link"
import { CalendarDays } from "lucide-react"

import { ErrorScreen } from "@/shared/components/error-screen"
import { buttonVariants } from "@/shared/components/ui/button"

/**
 * Erro em uma tela do painel. Fica abaixo do layout `(app)`, então o menu
 * lateral continua visível e a pessoa pode seguir para outra tela.
 */
export default function AppError({ error, retry }: { error: unknown; retry: () => void }) {
  return (
    <ErrorScreen
      error={error}
      retry={retry}
      title="Não foi possível carregar esta página"
      description="Algo deu errado ao buscar os dados. Tente novamente; se o problema continuar, volte para a agenda."
      secondaryAction={
        <Link href="/" className={buttonVariants({ variant: "outline" })}>
          <CalendarDays aria-hidden />
          Ir para a agenda
        </Link>
      }
    />
  )
}
