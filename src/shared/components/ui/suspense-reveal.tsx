import { Suspense, ViewTransition } from "react"

type SuspenseRevealProps = {
  /** Esqueleto mostrado enquanto o conteúdo carrega. */
  fallback: React.ReactNode
  children: React.ReactNode
}

/**
 * `<Suspense>` com a troca animada do esqueleto para o conteúdo: o esqueleto
 * sai rápido e o conteúdo entra com um fade e uma leve subida, depois que o
 * esqueleto saiu. As animações ficam em `globals.css` (`skeleton-exit` /
 * `content-enter`). `default="none"` evita que esses blocos animem em
 * transições que não são deles, como a troca de tela.
 */
function SuspenseReveal({ fallback, children }: SuspenseRevealProps) {
  return (
    <Suspense
      fallback={
        <ViewTransition exit="skeleton-exit" default="none">
          {fallback}
        </ViewTransition>
      }
    >
      <ViewTransition enter="content-enter" default="none">
        {children}
      </ViewTransition>
    </Suspense>
  )
}

export { SuspenseReveal }
