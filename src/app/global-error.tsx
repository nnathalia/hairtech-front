"use client"

import { ErrorScreen } from "@/shared/components/error-screen"

import { fontVariables } from "./fonts"
import "./globals.css"

/**
 * Erro no próprio layout raiz. Substitui o documento inteiro, por isso monta
 * `<html>`/`<body>` e importa os estilos e as fontes. Não aceita `metadata`:
 * o título vai pela tag `<title>` do React.
 */
export default function GlobalError({ error, retry }: { error: unknown; retry: () => void }) {
  return (
    <html lang="pt-BR" className={`${fontVariables} h-full antialiased`}>
      <body className="flex min-h-full flex-col">
        <title>Erro · HairTech</title>
        <ErrorScreen size="page" error={error} retry={retry} />
      </body>
    </html>
  )
}
