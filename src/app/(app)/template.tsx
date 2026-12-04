import { ViewTransition } from "react"

/**
 * Transição entre as telas do painel. O template remonta a cada troca de rota
 * (mas não quando só a query muda, como nos filtros da agenda): a tela antiga
 * sai rápido e a nova entra com um fade e uma leve subida. As animações ficam
 * em `globals.css` (`page-enter` / `page-exit`).
 */
export default function AppTemplate({ children }: { children: React.ReactNode }) {
  return (
    <ViewTransition enter="page-enter" exit="page-exit" default="none">
      <div className="flex min-h-0 flex-1 flex-col">{children}</div>
    </ViewTransition>
  )
}
