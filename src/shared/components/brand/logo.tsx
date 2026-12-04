import * as React from "react"
import { Scissors } from "lucide-react"

import { cn } from "@/shared/utils/cn"

/**
 * Marca HairTech — "Sistema de Marca".
 *
 * O símbolo é o mesmo glifo "scissors" da Lucide usado na interface, com
 * traço 2.2. Regras: não rotacionar, não trocar as cores, não distorcer a
 * proporção e não afinar o traço. O dourado aparece apenas no suporte
 * (tile do app icon), nunca no traço do símbolo.
 */
type LogoTone = "default" | "inverse" | "mono"

const SYMBOL_TONE: Record<LogoTone, string> = {
  default: "text-green-d",
  inverse: "text-white",
  mono: "text-ink",
}

const WORDMARK_TONE: Record<LogoTone, string> = {
  default: "text-ink",
  inverse: "text-white",
  mono: "text-ink",
}

const VERSION_TONE: Record<LogoTone, string> = {
  default: "text-subtle",
  inverse: "text-sidebar-muted",
  mono: "text-ink/70",
}

type LogoSymbolProps = {
  /** Tamanho em px. A leitura permanece nítida até 16px. */
  size?: number
  tone?: LogoTone
  className?: string
}

function LogoSymbol({ size = 24, tone = "default", className }: LogoSymbolProps) {
  return (
    <Scissors
      aria-hidden
      size={size}
      strokeWidth={2.2}
      className={cn("shrink-0", SYMBOL_TONE[tone], className)}
    />
  )
}

type LogoProps = {
  /** `horizontal` para cabeçalho/sidebar; `stacked` é o lockup primário. */
  variant?: "horizontal" | "stacked"
  tone?: LogoTone
  /** Exibe a linha "Versão 1.0". */
  showVersion?: boolean
  className?: string
}

function Logo({
  variant = "horizontal",
  tone = "default",
  showVersion = true,
  className,
}: LogoProps) {
  const version = showVersion && (
    <span
      className={cn(
        "text-[10px] font-medium tracking-[0.28em] uppercase",
        VERSION_TONE[tone]
      )}
    >
      Versão 1.0
    </span>
  )

  if (variant === "stacked") {
    return (
      <span
        role="img"
        aria-label="HairTech versão 1.0"
        className={cn("inline-flex flex-col items-center gap-3", className)}
      >
        <LogoSymbol size={64} tone={tone} />
        <span className="flex flex-col items-center gap-1">
          <span
            className={cn(
              "font-heading text-[32px] leading-none font-bold tracking-[-0.02em]",
              WORDMARK_TONE[tone]
            )}
          >
            HairTech
          </span>
          {version}
        </span>
      </span>
    )
  }

  return (
    <span
      role="img"
      aria-label="HairTech versão 1.0"
      className={cn("inline-flex items-center gap-3", className)}
    >
      <LogoSymbol size={28} tone={tone} />
      <span
        aria-hidden
        className={cn(
          "h-8 w-px",
          tone === "inverse" ? "bg-white/20" : "bg-border"
        )}
      />
      <span className="flex flex-col gap-1">
        <span
          className={cn(
            "font-heading text-xl leading-none font-bold tracking-[-0.02em]",
            WORDMARK_TONE[tone]
          )}
        >
          HairTech
        </span>
        {version}
      </span>
    </span>
  )
}

type AppIconProps = {
  size?: number
  /** Brilho dourado ao redor do tile. Desligue em fundos escuros, como a sidebar. */
  glow?: boolean
  className?: string
}

/** Ícone de app: tile dourado com o símbolo em verde profundo. */
function AppIcon({ size = 48, glow = true, className }: AppIconProps) {
  return (
    <span
      role="img"
      aria-label="HairTech"
      style={{ width: size, height: size, borderRadius: size / 4 }}
      className={cn(
        "inline-flex shrink-0 items-center justify-center bg-linear-135 from-gold to-gold-d",
        glow
          ? "shadow-[0_6px_16px_rgb(184_140_20/0.28),inset_0_1px_0_rgb(255_255_255/0.28)]"
          : "shadow-[inset_0_1px_0_rgb(255_255_255/0.28)]",
        className
      )}
    >
      <LogoSymbol size={Math.round(size * 0.42)} />
    </span>
  )
}

export { Logo, LogoSymbol, AppIcon, type LogoTone }
