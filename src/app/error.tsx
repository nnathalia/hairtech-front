"use client"

import { ErrorScreen } from "@/shared/components/error-screen"

/**
 * Erro fora do painel (ex.: telas de login, ou o próprio layout do painel ao
 * validar a sessão com a API fora do ar). Ocupa a janela, com a marca no topo.
 */
export default function ErrorPage({ error, retry }: { error: unknown; retry: () => void }) {
  return <ErrorScreen size="page" error={error} retry={retry} />
}
