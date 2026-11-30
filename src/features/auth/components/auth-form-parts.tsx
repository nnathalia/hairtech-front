import * as React from "react"
import { CircleX, LoaderCircle, type LucideIcon } from "lucide-react"

import { Logo } from "@/shared/components/brand/logo"
import { Button } from "@/shared/components/ui/button"
import { cn } from "@/shared/utils/cn"

/** Cabeçalho do formulário: ícone em tile (opcional), título e subtítulo. */
function AuthFormHeader({
  icon: Icon,
  title,
  children,
}: {
  icon?: LucideIcon
  title: string
  children?: React.ReactNode
}) {
  return (
    <header className="flex flex-col">
      {/* Sem o painel de marca (abaixo de lg), a logo abre o formulário, alinhada ao título. */}
      <Logo className="mb-10 self-start lg:hidden" />
      {Icon && (
        <span
          aria-hidden
          className="mb-4.5 flex size-11.5 items-center justify-center rounded-xl bg-green-tint text-green"
        >
          <Icon size={23} />
        </span>
      )}
      <h1
        className={cn(
          "font-heading leading-tight font-bold tracking-tight text-ink",
          Icon ? "mb-1.5 text-[25px]" : "text-[27px]"
        )}
      >
        {title}
      </h1>
      {children && <div className="text-[13px] text-subtle">{children}</div>}
    </header>
  )
}

/** "Conta: fulano@…" exibido nas telas de definição de senha. */
function AccountEmail({ email }: { email: string }) {
  return (
    <p className="flex flex-wrap items-baseline gap-1.25">
      <span>Conta:</span>
      <span className="text-sm break-all text-ink">{email}</span>
    </p>
  )
}

/** Mensagem de erro geral do formulário (falha da API, link inválido…). */
function AuthFormAlert({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <div
      role="alert"
      className={cn(
        "flex items-start gap-2.5 rounded-lg border border-st-cancel-border bg-st-cancel-bg px-3.75 py-3.25 text-[12.5px] leading-[1.45] text-st-cancel",
        className
      )}
    >
      <CircleX aria-hidden size={18} className="shrink-0" />
      <p className="flex-1">{children}</p>
    </div>
  )
}

/** Botão primário de envio, largura total e 44px de altura como no Figma. */
function AuthSubmitButton({
  pending,
  children,
}: {
  pending: boolean
  children: React.ReactNode
}) {
  return (
    <Button
      type="submit"
      disabled={pending}
      aria-busy={pending || undefined}
      className="h-11 w-full text-[13.5px]"
    >
      {pending ? <LoaderCircle aria-hidden className="animate-spin" /> : null}
      {children}
    </Button>
  )
}

/** Linha de rodapé com ícone pequeno (aviso de segurança, validade do link). */
function AuthFootnote({ icon: Icon, children }: { icon: LucideIcon; children: React.ReactNode }) {
  return (
    <p className="flex items-center justify-center gap-2 text-center text-xs text-subtle">
      <Icon aria-hidden size={14} className="shrink-0" />
      {children}
    </p>
  )
}

export { AccountEmail, AuthFootnote, AuthFormAlert, AuthFormHeader, AuthSubmitButton }
