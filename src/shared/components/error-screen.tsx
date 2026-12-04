"use client"

import { useEffect } from "react"
import { RotateCw, TriangleAlert } from "lucide-react"

import { Button } from "@/shared/components/ui/button"

import { StatusScreen } from "./status-screen"

/**
 * O `digest` liga a tela ao log do servidor. Em produção o Next não repassa a
 * mensagem original de erros de Server Components, só esse código.
 */
function errorDigest(error: unknown): string | undefined {
  return error instanceof Error && "digest" in error && typeof error.digest === "string"
    ? error.digest
    : undefined
}

type ErrorScreenProps = {
  /** O valor lançado, como o Next entrega ao `error.tsx`. */
  error: unknown
  /** `retry` do `error.tsx`: busca e renderiza o segmento de novo. */
  retry: () => void
  title?: string
  description?: string
  /** Ação extra ao lado de "Tentar novamente", ex.: voltar para a agenda. */
  secondaryAction?: React.ReactNode
  size?: "page" | "section"
}

/** Conteúdo comum dos `error.tsx` e do `global-error.tsx`. */
function ErrorScreen({
  error,
  retry,
  title = "Não foi possível carregar esta página",
  description = "O servidor não respondeu como esperado. Verifique sua conexão e tente novamente em instantes.",
  secondaryAction,
  size = "section",
}: ErrorScreenProps) {
  useEffect(() => {
    console.error(error)
  }, [error])

  const digest = errorDigest(error)

  return (
    <StatusScreen
      size={size}
      tone="danger"
      icon={<TriangleAlert />}
      title={title}
      description={description}
      actions={
        <>
          {secondaryAction}
          <Button onClick={() => retry()}>
            <RotateCw aria-hidden />
            Tentar novamente
          </Button>
        </>
      }
      footnote={digest && `Código do erro: ${digest}`}
    />
  )
}

export { ErrorScreen, errorDigest }
