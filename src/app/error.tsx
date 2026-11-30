"use client"

import { useEffect } from "react"
import { RotateCw, TriangleAlert } from "lucide-react"

import { Logo } from "@/shared/components/brand/logo"
import { Button } from "@/shared/components/ui/button"

/**
 * Erro inesperado em uma página (ex.: API fora do ar ao validar a sessão).
 * Em produção o Next não repassa a mensagem original; o `digest` liga a tela
 * ao log do servidor.
 */
export default function ErrorPage({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error)
  }, [error])

  const digest =
    error instanceof Error && "digest" in error && typeof error.digest === "string"
      ? error.digest
      : undefined

  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-8 p-6 text-center">
      <Logo />
      <div className="flex max-w-md flex-col items-center gap-3">
        <span
          aria-hidden
          className="flex size-11.5 items-center justify-center rounded-xl bg-st-cancel-bg text-st-cancel"
        >
          <TriangleAlert size={23} />
        </span>
        <h1 className="ht-h1 text-ink">Não foi possível carregar esta página</h1>
        <p className="ht-sub">
          O servidor não respondeu como esperado. Verifique sua conexão e tente novamente em
          instantes.
        </p>
        {digest && <p className="text-xs text-subtle-2">Código do erro: {digest}</p>}
      </div>
      <Button onClick={() => retry()}>
        <RotateCw aria-hidden />
        Tentar novamente
      </Button>
    </main>
  )
}
