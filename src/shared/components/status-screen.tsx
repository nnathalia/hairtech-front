import { LoaderCircle } from "lucide-react"

import { Logo } from "@/shared/components/brand/logo"
import { cn } from "@/shared/utils/cn"

type StatusTone = "neutral" | "danger" | "brand"

const TONE: Record<StatusTone, string> = {
  neutral: "bg-st-neutral-bg text-subtle",
  danger: "bg-st-cancel-bg text-st-cancel",
  brand: "bg-green-tint text-green",
}

type StatusScreenProps = {
  /** Ícone da Lucide, sem tamanho: o tile define 26px. */
  icon?: React.ReactNode
  /** `danger` para erro, `neutral` para "não encontrado", `brand` para avisos neutros da marca. */
  tone?: StatusTone
  /** Linha curta acima do título, ex.: "Erro 404". */
  eyebrow?: string
  title: string
  description?: React.ReactNode
  /** Botões ou links de saída. Um único primário por tela. */
  actions?: React.ReactNode
  /** Texto miúdo abaixo das ações, ex.: o código do erro. */
  footnote?: React.ReactNode
  /**
   * `page` ocupa a janela inteira, com a marca no topo (fora do painel).
   * `section` fica dentro do painel, ao lado do menu lateral.
   */
  size?: "page" | "section"
  /** Nível do título. `h1` quando o estado é a tela; `h2` em demonstrações. */
  headingLevel?: "h1" | "h2"
  className?: string
}

/**
 * Estado de tela inteira: erro, página não encontrada ou aviso de bloqueio.
 * Mesma composição em todas: tile com ícone, título, descrição e ações.
 */
function StatusScreen({
  icon,
  tone = "neutral",
  eyebrow,
  title,
  description,
  actions,
  footnote,
  size = "section",
  headingLevel = "h1",
  className,
}: StatusScreenProps) {
  const page = size === "page"
  // Fora do painel não há outro <main> na página.
  const Root = page ? "main" : "section"
  const Heading = headingLevel

  return (
    <Root
      className={cn(
        "flex flex-1 flex-col items-center justify-center gap-8 px-7.5 py-12 text-center",
        page && "min-h-dvh",
        className
      )}
    >
      {page && <Logo />}

      <div className="flex max-w-md flex-col items-center gap-4">
        {icon && (
          <span
            aria-hidden
            className={cn(
              "flex size-20 items-center justify-center rounded-xl [&_svg:not([class*='size-'])]:size-10.5",
              TONE[tone]
            )}
          >
            {icon}
          </span>
        )}

        <div className="flex flex-col items-center gap-1.5">
          {eyebrow && <p className="ht-eyebrow text-gold-d">{eyebrow}</p>}
          <Heading className={cn("text-ink", page ? "ht-h1" : "ht-h2")}>{title}</Heading>
          {description && (
            <p className={cn("max-w-96 text-subtle", page ? "ht-body" : "ht-sub")}>
              {description}
            </p>
          )}
        </div>
      </div>

      {actions && (
        <div className="flex flex-wrap items-center justify-center gap-3">{actions}</div>
      )}

      {footnote && <p className="text-xs text-subtle-2">{footnote}</p>}
    </Root>
  )
}

type LoadingScreenProps = {
  /** Texto lido por leitores de tela e exibido abaixo do indicador. */
  label?: string
  /** Mesma regra do `StatusScreen`: `page` mostra a marca e ocupa a janela. */
  size?: "page" | "section"
  className?: string
}

/** Carregamento genérico, para quando ainda não há esqueleto da tela de destino. */
function LoadingScreen({ label = "Carregando…", size = "page", className }: LoadingScreenProps) {
  const page = size === "page"

  return (
    <div
      role="status"
      aria-live="polite"
      className={cn(
        "flex flex-1 flex-col items-center justify-center gap-8 px-7.5 py-12",
        page && "min-h-dvh",
        className
      )}
    >
      {page && <Logo />}
      <span className="flex items-center gap-2.5 ht-sub">
        <LoaderCircle aria-hidden className="size-4.5 animate-spin text-green" />
        {label}
      </span>
    </div>
  )
}

export { StatusScreen, LoadingScreen, type StatusTone }
