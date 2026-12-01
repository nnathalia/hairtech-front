"use client"

import { LoaderCircle, LogOut } from "lucide-react"
import { useFormStatus } from "react-dom"

import { Button, type ButtonProps } from "@/shared/components/ui/button"
import { cn } from "@/shared/utils/cn"

import { logoutAction } from "../actions/auth-actions"

type LogoutButtonProps = Pick<ButtonProps, "className" | "variant"> & {
  /** Só o ícone (rodapé da sidebar). O texto "Sair" fica no `aria-label`. */
  iconOnly?: boolean
}

function SubmitButton({ className, variant = "outline", iconOnly = false }: LogoutButtonProps) {
  const { pending } = useFormStatus()
  const icon = pending ? <LoaderCircle aria-hidden className="animate-spin" /> : <LogOut aria-hidden />

  if (iconOnly) {
    return (
      <button
        type="submit"
        disabled={pending}
        aria-label="Sair"
        title="Sair"
        className={cn(
          "inline-flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-lg bg-white/6 text-sidebar-text transition-colors outline-none hover:bg-white/12 hover:text-white focus-visible:ring-3 focus-visible:ring-sidebar-ring/40 disabled:opacity-60 [&_svg]:size-3.5",
          className
        )}
      >
        {icon}
      </button>
    )
  }

  return (
    <Button type="submit" variant={variant} disabled={pending} className={className}>
      {icon}
      Sair
    </Button>
  )
}

/** Encerra a sessão na API, apaga o cookie e volta para o login. */
function LogoutButton(props: LogoutButtonProps) {
  return (
    <form action={logoutAction}>
      <SubmitButton {...props} />
    </form>
  )
}

export { LogoutButton }
