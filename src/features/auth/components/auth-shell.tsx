import * as React from "react"
import Image from "next/image"
import { CalendarDays, ChartColumn, Users } from "lucide-react"

import { LogoSymbol } from "@/shared/components/brand/logo"
import { cn } from "@/shared/utils/cn"

/**
 * Estrutura das telas de autenticação (login, primeiro acesso e redefinir senha).
 */
function AuthShell({
  panel,
  children,
}: {
  panel: React.ReactNode
  children: React.ReactNode
}) {
  return (
    <div className="flex min-h-svh flex-1 bg-surface lg:grid lg:grid-cols-12">
      {panel}
      <main className="flex min-w-0 flex-1 flex-col items-center justify-center px-4 py-12 sm:px-6 lg:col-span-8">
        {children}
      </main>
    </div>
  )
}

const panelBase =
  "relative hidden shrink-0 flex-col overflow-hidden bg-linear-to-b from-panel-from via-green-d via-55% to-panel-to lg:flex"

/** Tile dourado + "HairTech / versão 1.0" usado no topo do painel. */
function AuthBrand({ className }: { className?: string }) {
  return (
    <div className={cn("flex items-center gap-2.75", className)}>
      <span
        aria-hidden
        className="flex size-9.5 items-center justify-center rounded-[11px] bg-linear-135 from-gold from-15% to-gold-d to-85%"
      >
        <LogoSymbol size={21} />
      </span>
      <span className="flex flex-col gap-0.75 leading-none font-bold whitespace-nowrap">
        <span className="font-heading text-[19px] tracking-[-0.02em] text-white">HairTech</span>
        <span className="text-[11px] tracking-[0.04em] text-sidebar-muted uppercase">
          versão 1.0
        </span>
      </span>
    </div>
  )
}

function DecoRing({
  size,
  className,
}: {
  size: 360 | 480 | 520
  className: string
}) {
  return (
    <Image
      src={`/auth/deco-ring-${size}.svg`}
      alt=""
      aria-hidden
      width={size}
      height={size}
      className={cn("pointer-events-none absolute max-w-none", className)}
    />
  )
}

const LOGIN_FEATURES = [
  { icon: CalendarDays, label: "Agenda" },
  { icon: Users, label: "Histórico do cliente" },
  { icon: ChartColumn, label: "Faturamento" },
]

/** Painel largo da tela de login (Figma 01): marca no topo, manifesto na base. */
function LoginBrandPanel() {
  return (
    <aside className={cn(panelBase, "px-10 py-13.5 lg:col-span-4 xl:px-13")}>
      <DecoRing size={520} className="-top-40 left-100" />
      <DecoRing size={360} className="-top-20 left-120" />

      <AuthBrand className="relative" />
      <div className="flex-1" />

      <div className="relative flex flex-col gap-4.5">
        <p className="text-[13px] font-bold tracking-widest text-gold-l uppercase">
          Gestão de salão, simplificada
        </p>
        <h2 className="font-heading text-[30px] leading-[1.08] xl:text-[34px] font-bold tracking-[-0.03em] text-white">
          Sua agenda,
          <br />
          seus clientes e
          <br />o caixa em um só lugar.
        </h2>
        <p className="max-w-105 text-[15.5px] leading-[1.6] text-panel-muted">
          Marque horários sem conflitos, acompanhe o histórico de cada cliente e controle o
          faturamento do salão, tudo pelo navegador.
        </p>
        <ul className="flex flex-wrap gap-x-5 gap-y-3 pt-5">
          {LOGIN_FEATURES.map(({ icon: Icon, label }) => (
            <li key={label} className="flex items-center gap-2.25">
              <Icon aria-hidden size={17} className="text-gold" />
              <span className="text-[13.5px] font-medium text-panel-text">{label}</span>
            </li>
          ))}
        </ul>
      </div>
    </aside>
  )
}

/** Painel estreito das telas de senha (Figma 02, 03 e 03b). */
function AuthBrandPanel({
  eyebrow,
  title,
  description,
}: {
  eyebrow: string
  title: React.ReactNode
  description: React.ReactNode
}) {
  return (
    <aside className={cn(panelBase, "justify-center px-13 lg:col-span-4")}>
      <DecoRing size={480} className="-top-37.5 left-85" />
      <AuthBrand className="absolute top-13.5 left-13" />

      <div className="relative flex flex-col gap-4">
        <p className="text-[12.5px] font-bold tracking-widest text-gold-l uppercase">{eyebrow}</p>
        <h2 className="font-heading text-[34px] leading-[1.12] font-bold tracking-[-0.03em] text-white">
          {title}
        </h2>
        <p className="max-w-95 text-[15px] leading-[1.6] text-panel-muted">{description}</p>
      </div>
    </aside>
  )
}

export { AuthShell, AuthBrandPanel, LoginBrandPanel }
